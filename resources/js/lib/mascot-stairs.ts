/** Ukuran tetap tangga maskot, dalam piksel. */
const TOP = 110;
const SIDE = 16;
const MAX_WIDTH = 440;
const FLIGHT_DROP = 240;
const STEP_RISE = 26;
/** Lebar terbesar pojok printer di dasar kolom, tujuan akhir maskot. Tingginya separuh lebarnya. */
export const CORNER_MAX_WIDTH = 500;

export type Flight = {
    /** true: anak tangga turun ke kanan. */
    toRight: boolean;
    /** Tepi kiri dan tinggi tiap anak tangga, dari atas ke bawah. */
    treads: { x: number; y: number }[];
};

export type StairLayout = {
    run: number;
    rise: number;
    flights: Flight[];
    /** Titik kaki maskot di lantai pojok printer. */
    floor: { x: number; y: number };
};

/**
 * Tangga zig-zag yang mengisi kolom selebar `width` dan setinggi `height`, menyisakan pojok printer di bawahnya.
 * Setiap putaran turun ke arah sebaliknya, jadi tangganya tetap muat di kolom sempit tapi panjang.
 */
export function stairLayout(width: number, height: number): StairLayout {
    const span = Math.min(width - SIDE * 2, MAX_WIDTH);
    const left = (width - span) / 2;
    const corner = Math.min(width, CORNER_MAX_WIDTH);
    const room = height - corner / 2 - TOP;
    const flightCount =
        room < FLIGHT_DROP / 2
            ? 0
            : Math.max(1, Math.round(room / FLIGHT_DROP));
    const drop = flightCount === 0 ? 0 : room / flightCount;
    const steps = Math.max(4, Math.round(drop / STEP_RISE));
    const rise = drop / steps;
    const run = span / steps;

    const flights = Array.from({ length: flightCount }, (_, index) => {
        const toRight = index % 2 === 0;

        return {
            toRight,
            treads: Array.from({ length: steps }, (_, step) => ({
                x: toRight ? left + step * run : left + span - (step + 1) * run,
                y: TOP + index * drop + step * rise,
            })),
        };
    });

    return {
        run,
        rise,
        flights,
        floor: { x: (width - corner) / 2 + corner * 0.8, y: height - 8 },
    };
}

export type StairSpot = {
    x: number;
    y: number;
    toRight: boolean;
    atFloor: boolean;
    /** Berapa anak tangga sudah dilewati, termasuk pecahannya. */
    step: number;
};

/**
 * Posisi kaki maskot untuk `progress` 0 sampai 1: menapaki anak tangga satu per satu dari atas,
 * lalu turun ke lantai pojok printer di akhir.
 */
export function stairSpot(layout: StairLayout, progress: number): StairSpot {
    const treads = layout.flights.flatMap((flight) =>
        flight.treads.map((tread) => ({
            x: tread.x + layout.run / 2,
            y: tread.y,
            toRight: flight.toRight,
        })),
    );
    const stops = [...treads, { ...layout.floor, toRight: true }];
    const position = Math.min(Math.max(progress, 0), 1) * (stops.length - 1);
    const index = Math.floor(position);
    const from = stops[index];
    const to = stops[Math.min(index + 1, stops.length - 1)];
    const along = position - index;

    return {
        x: from.x + (to.x - from.x) * along,
        y: along < 0.5 ? from.y : to.y,
        toRight: from.toRight,
        atFloor:
            index >= stops.length - 1 ||
            (index === stops.length - 2 && along > 0.5),
        step: position,
    };
}
