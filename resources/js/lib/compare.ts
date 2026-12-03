import { colorLabel, serviceLabel, unitLabel } from '@/lib/labels';

export type PriceMark = {
    note: string | null;
    startsFrom: boolean;
    estimated: boolean;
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

export function rowDetail(row: CompareRow): string {
    return [
        row.paperSize?.toUpperCase(),
        row.colorMode && colorLabel(row.colorMode),
        unitLabel(row.unit),
    ]
        .filter(Boolean)
        .join(' · ');
}

/** Harga "mulai" dan harga perkiraan belum pasti, jadi tidak pernah disebut paling murah. */
export function cheapestForVisible(
    row: CompareRow,
    shopIndices: number[],
): Set<number> {
    const available = shopIndices
        .map((index) => ({ index, price: row.prices[index] }))
        .filter(
            (item): item is { index: number; price: number } =>
                item.price !== null &&
                !row.marks[item.index]?.startsFrom &&
                !row.marks[item.index]?.estimated,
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

export function priceFootnotes(
    rows: CompareRow[],
    shops: { name: string }[],
    shopIndices: number[],
): { key: string; text: string }[] {
    return rows.flatMap((row) =>
        shopIndices.flatMap((shopIndex) => {
            const note = row.marks[shopIndex]?.note;
            const detail = rowDetail(row);

            return note
                ? [
                      {
                          key: `${shopIndex}-${rowKey(row)}`,
                          text: `${shops[shopIndex].name}, ${serviceLabel(row.service).toLowerCase()}${detail ? ` (${detail})` : ''}: ${note}`,
                      },
                  ]
                : [];
        }),
    );
}
