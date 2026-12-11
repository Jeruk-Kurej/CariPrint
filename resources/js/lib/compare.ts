import { colorLabel } from '@/lib/labels';
import { selected } from '@/routes/compare';

export type PriceMark = {
    note: string | null;
    startsFrom: boolean;
    estimated?: boolean;
};

export type CompareRow = {
    service: string;
    paperSize: string | null;
    colorMode: string | null;
    unit: string;
    prices: (number | null)[];
    marks: (PriceMark | null)[];
    cheapest: number[];
};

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

export type CompareTab =
    | 'all'
    | 'print-a4'
    | 'print-f4'
    | 'print-a3'
    | 'photocopy'
    | 'other';

export const compareTabs: { id: CompareTab; label: string }[] = [
    { id: 'all', label: 'Semua layanan' },
    { id: 'print-a4', label: 'Print A4' },
    { id: 'print-f4', label: 'Print F4' },
    { id: 'print-a3', label: 'Print A3' },
    { id: 'photocopy', label: 'Fotokopi' },
    { id: 'other', label: 'Jilid & lainnya' },
];

/** Satu tab berisi sedikit kolom saja, jadi tabelnya muat tanpa banyak digeser. */
export function tabOf(row: CompareRow): Exclude<CompareTab, 'all'> {
    if (row.service === 'Print') {
        return `print-${row.paperSize}` as Exclude<CompareTab, 'all'>;
    }

    return row.service === 'Photocopy' ? 'photocopy' : 'other';
}

/** Urut dari harga paling murah di kolom ini. Tempat tanpa harga di kolom itu pindah ke paling bawah. */
export function sortByPrice(row: CompareRow, shopIndices: number[]): number[] {
    return [...shopIndices].sort((a, b) => {
        const priceA = row.prices[a];
        const priceB = row.prices[b];

        if (priceA === null || priceB === null) {
            return priceA === priceB ? 0 : priceA === null ? 1 : -1;
        }

        return priceA - priceB;
    });
}

/** Link perbandingan tempat pilihan, bisa dibagikan karena isinya hanya nama tempat di URL. */
export function pickedUrl(slugs: string[]): string {
    return selected({ query: { toko: slugs.join(',') } }).url;
}
