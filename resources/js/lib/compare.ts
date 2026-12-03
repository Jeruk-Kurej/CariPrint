import { colorLabel, serviceLabel } from '@/lib/labels';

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

/** Catatan harga dikumpulkan per tempat, supaya nama tempatnya cukup ditulis sekali. */
export function priceNotes(
    rows: CompareRow[],
    shops: { id: number; name: string }[],
    shopIndices: number[],
): { id: number; name: string; notes: { key: string; text: string }[] }[] {
    return shopIndices.flatMap((shopIndex) => {
        const notes = rows.flatMap((row) => {
            const note = row.marks[shopIndex]?.note;
            const label = [serviceLabel(row.service), rowDetail(row)]
                .filter(Boolean)
                .join(' ');

            return note
                ? [{ key: rowKey(row), text: `${label}: ${note}` }]
                : [];
        });

        return notes.length > 0 ? [{ ...shops[shopIndex], notes }] : [];
    });
}
