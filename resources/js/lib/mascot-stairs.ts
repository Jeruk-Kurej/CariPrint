/** Ukuran tetap tangga maskot, dalam piksel. */
const TOP = 110;
const SIDE = 16;
const MAX_WIDTH = 460;
const FLIGHT_DROP = 240;
const STEP_RISE = 26;
const LANDING_WIDTH = 76;
/** Tebal papan tangga dan bordes. */
export const SLAB = 18;
/** Seberapa tinggi maskot melambung sebelum mendarat di lantai. */
const HOP = 46;
/** Bobot lompatan terhadap satu langkah, supaya lompatannya tidak terlalu cepat. */
const JUMP_STEPS = 4;
/** Sisa lompatan yang sudah dianggap mendarat, karena scroll yang dihaluskan jarang tepat di ujung. */
const LANDED = 0.97;
/** Lebar terbesar pojok printer di dasar kolom, tujuan akhir maskot. Tingginya separuh lebarnya. */
export const CORNER_MAX_WIDTH = 500;

/** Pijakan datar di ujung tiap putaran tangga, tempat maskot berbalik arah. */
export type Landing = { x: number; y: number; width: number; height: number };

export type Flight = {
    /** true: anak tangga turun ke kanan. */
    toRight: boolean;
    /** Tepi atas bordes tempat putaran ini dimulai. */
    top: number;
    /** Tepi kiri dan tinggi tiap anak tangga, dari atas ke bawah. */
    treads: { x: number; y: number }[];
};

export type StairLayout = {
    run: number;
    rise: number;
    flights: Flight[];
    landings: Landing[];
    /** Titik kaki maskot di lantai pojok printer. */
    floor: { x: number; y: number };
};

/**
 * Tangga zig-zag yang mengisi kolom selebar `width` dan setinggi `height`, menyisakan pojok printer di bawahnya.
 * Setiap putaran dimulai dan diakhiri bordes, lalu putaran berikutnya turun ke arah sebaliknya.
 */
export function stairLayout(width: number, height: number): StairLayout {
    const total = Math.min(width - SIDE * 2, MAX_WIDTH);
    const left = (width - total) / 2;
    const span = total - LANDING_WIDTH * 2;
    const corner = Math.min(width, CORNER_MAX_WIDTH);
    const room = height - corner / 2 - TOP - STEP_RISE - SLAB;
    const flightCount =
        span <= 0 || room < FLIGHT_DROP / 2
            ? 0
            : Math.max(1, Math.round(room / FLIGHT_DROP));
    const drop = flightCount === 0 ? 0 : room / flightCount;
    const steps = Math.max(3, Math.round(drop / STEP_RISE) - 1);
    const rise = drop / (steps + 1);
    const run = span / steps;
    const start = left + LANDING_WIDTH;

    const flights = Array.from({ length: flightCount }, (_, index) => {
        const toRight = index % 2 === 0;
        const top = TOP + index * drop;

        return {
            toRight,
            top,
            treads: Array.from({ length: steps }, (_, step) => ({
                x: toRight
                    ? start + step * run
                    : start + span - (step + 1) * run,
                y: top + (step + 1) * rise,
            })),
        };
    });

    const landings = Array.from({ length: flightCount + 1 }, (_, index) => ({
        x: index % 2 === 0 ? left : left + total - LANDING_WIDTH,
        y: TOP + index * drop,
        width: LANDING_WIDTH,
        height: rise + SLAB,
    }));

    return {
        run,
        rise,
        flights,
        landings,
        floor: { x: (width - corner) / 2 + corner * 0.8, y: height - 8 },
    };
}

export type StairSpot = {
    x: number;
    y: number;
    toRight: boolean;
    jumping: boolean;
    atFloor: boolean;
    /** Berapa langkah sudah dilewati, termasuk pecahannya. Dipakai untuk ganti kaki saat berjalan. */
    step: number;
};

type Stop = { x: number; y: number; toRight: boolean; cost: number };

function stopsOf(layout: StairLayout): Stop[] {
    const stops: Stop[] = [];

    layout.flights.forEach((flight, index) => {
        const landing = layout.landings[index];
        stops.push({
            x: landing.x + landing.width / 2,
            y: landing.y,
            toRight: flight.toRight,
            cost: 1,
        });
        flight.treads.forEach((tread) =>
            stops.push({
                x: tread.x + layout.run / 2,
                y: tread.y,
                toRight: flight.toRight,
                cost: 1,
            }),
        );
    });

    const last = layout.landings[layout.landings.length - 1];

    if (last) {
        const x = last.x + last.width / 2;
        stops.push({
            x,
            y: last.y,
            toRight: layout.floor.x >= x,
            cost: JUMP_STEPS,
        });
    }

    stops.push({ ...layout.floor, toRight: true, cost: 0 });

    return stops;
}

/** Panjang seluruh jalur dalam satuan langkah: satu langkah menapak, dan lompatan bernilai beberapa langkah. */
export function pathCost(layout: StairLayout): number {
    return stopsOf(layout).reduce((sum, stop) => sum + stop.cost, 0);
}

/**
 * `progress` tempat lompatan dari bordes terakhir dimulai. Dari titik ini sampai lantai maskot tidak boleh
 * berhenti di tengah udara. Bernilai 1 kalau tangganya tidak punya bordes untuk melompat.
 */
export function jumpStartProgress(layout: StairLayout): number {
    const total = pathCost(layout);

    return total === 0 || layout.landings.length === 0
        ? 1
        : (total - JUMP_STEPS) / total;
}

/**
 * Posisi kaki maskot untuk `progress` 0 sampai 1: menapaki bordes dan anak tangga satu per satu dari atas,
 * lalu melompat dari bordes terakhir ke lantai pojok printer.
 */
export function stairSpot(layout: StairLayout, progress: number): StairSpot {
    const stops = stopsOf(layout);
    const totalCost = stops.reduce((sum, stop) => sum + stop.cost, 0);
    let remaining = Math.min(Math.max(progress, 0), 1) * totalCost;
    let index = 0;

    while (index < stops.length - 2 && remaining >= stops[index].cost) {
        remaining -= stops[index].cost;
        index += 1;
    }

    const from = stops[index];
    const to = stops[Math.min(index + 1, stops.length - 1)];
    const along = from.cost === 0 ? 1 : Math.min(remaining / from.cost, 1);
    const jumping = index === stops.length - 2 && stops.length > 1;
    const y = jumping
        ? from.y +
          (to.y - from.y) * along * along -
          HOP * 4 * along * (1 - along)
        : along < 0.5
          ? from.y
          : to.y;

    return {
        x: from.x + (to.x - from.x) * along,
        y,
        toRight: from.toRight,
        jumping: jumping && along > 0 && along < LANDED,
        atFloor: jumping && along >= LANDED,
        step: index + along,
    };
}
