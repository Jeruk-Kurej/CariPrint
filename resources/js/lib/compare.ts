import { colorLabel } from '@/lib/labels';

export type PriceMark = {
    note: string | null;
    startsFrom: boolean;
};

export type CompareRow = {
    service: string;
    paperSize: string | null;
    colorMode: string | null;
    unit: string;
    prices: (number | null)[];
    marks: (PriceMark | null)[];
    /** Asal tiap harga. Di tabel semua tempat selalu terverifikasi, di perbandingan pilihan bisa perkiraan. */
    sources: ('verified' | 'estimated' | null)[];
    cheapest: number[];
};

export type PickDiff =
    | { kind: 'same'; estimated: boolean }
    | { kind: 'cheaper'; index: 0 | 1; amount: number; estimated: boolean };

/**
 * Selisih harga dua tempat untuk satu baris. Harga "mulai" hanya batas bawah, jadi tidak dibandingkan.
 * `estimated` berarti salah satu harganya perkiraan, jadi selisihnya juga perkiraan.
 */
export function pickDiff(row: CompareRow): PickDiff | null {
    const [a, b] = row.prices;

    if (a == null || b == null) {
        return null;
    }

    if (row.marks[0]?.startsFrom || row.marks[1]?.startsFrom) {
        return null;
    }

    const estimated =
        row.sources[0] !== 'verified' || row.sources[1] !== 'verified';

    return a === b
        ? { kind: 'same', estimated }
        : {
              kind: 'cheaper',
              index: a < b ? 0 : 1,
              amount: Math.abs(a - b),
              estimated,
          };
}

export function rowKey(row: CompareRow): string {
    return `${row.service}-${row.paperSize}-${row.colorMode}-${row.unit}`;
}

/** Ukuran kertas dan warna saja. Layanan dan satuannya sudah ditulis sekali di kepala kelompok. */
export function rowDetail(row: CompareRow): string {
    return [
        row.paperSize?.toUpperCase(),
        row.colorMode && colorLabel(row.colorMode),
    ]
        .filter(Boolean)
        .join(' · ');
}

/** Kolom berurutan dengan layanan dan satuan yang sama digabung di bawah satu judul. */
export function serviceGroups(
    rows: CompareRow[],
): { key: string; service: string; unit: string; span: number }[] {
    const groups: ReturnType<typeof serviceGroups> = [];

    for (const row of rows) {
        const key = `${row.service}-${row.unit}`;
        const last = groups.at(-1);

        if (last?.key === key) {
            last.span += 1;
        } else {
            groups.push({ key, service: row.service, unit: row.unit, span: 1 });
        }
    }

    return groups;
}

/** Harga "mulai" belum pasti, jadi tidak pernah disebut paling murah. */
export function cheapestForVisible(
    row: CompareRow,
    shopIndices: number[],
): Set<number> {
    const available = shopIndices
        .map((index) => ({ index, price: row.prices[index] }))
        .filter(
            (item): item is { index: number; price: number } =>
                item.price !== null && !row.marks[item.index]?.startsFrom,
        );

    if (available.length < 2) {
        return new Set();
    }

    const lowest = Math.min(...available.map((item) => item.price));

    return new Set(
        available
            .filter((item) => item.price === lowest)
            .map((item) => item.index),
    );
}
