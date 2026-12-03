import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { PriceCell } from '@/components/compare/price-cell';
import { OpenStatusBadge } from '@/components/directory/open-status-badge';
import { Button } from '@/components/ui/button';
import { useScrollHint } from '@/hooks/use-scroll-hint';
import {
    cheapestForVisible,
    priceFootnotes,
    rowDetail,
    rowKey,
} from '@/lib/compare';
import type { CompareRow } from '@/lib/compare';
import { serviceLabel } from '@/lib/labels';
import { show } from '@/routes/directory';
import type { OpenState } from '@/types';

const PAGE_SIZE = 50;

export type CompareShop = {
    id: number;
    name: string;
    address: string;
    slug: string;
    openState: OpenState;
};

/**
 * Satu baris per tempat printing, satu kolom per layanan. Dengan orientasi ini,
 * penambahan tempat baru selalu memanjang ke bawah, bukan melebar ke kanan.
 * Barisnya dimunculkan bertahap supaya ratusan tempat tetap ringan di HP.
 * Kalau kolomnya tidak muat, tabel bisa digeser dan ada petunjuk di tepi kanan serta di bawah tabel.
 */
export function CompareTable({
    shops,
    shopIndices,
    rows,
}: {
    shops: CompareShop[];
    shopIndices: number[];
    rows: CompareRow[];
}) {
    const scroll = useScrollHint<HTMLDivElement>();
    const [limit, setLimit] = useState(PAGE_SIZE);
    const shownIndices = shopIndices.slice(0, limit);
    const cheapestByRow = rows.map((row) =>
        cheapestForVisible(row, shopIndices),
    );
    const footnotes = priceFootnotes(rows, shops, shownIndices);

    return (
        <div className="flex flex-col gap-2">
            <div className="relative overflow-hidden paper-card">
                <div
                    ref={scroll.ref}
                    className="max-w-full overflow-x-auto [contain:paint]"
                >
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-muted text-left">
                                <th
                                    scope="col"
                                    className="sticky left-0 z-10 min-w-28 bg-muted px-3 py-3 font-medium text-muted-foreground md:min-w-56 md:px-4"
                                >
                                    Tempat print ({shopIndices.length})
                                </th>
                                {rows.map((row) => (
                                    <th
                                        key={rowKey(row)}
                                        scope="col"
                                        className="min-w-24 px-3 py-3 text-left font-normal md:min-w-36 md:px-4 md:whitespace-nowrap"
                                    >
                                        <p className="font-display font-semibold text-foreground">
                                            {serviceLabel(row.service)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {rowDetail(row)}
                                        </p>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {shownIndices.map((shopIndex) => {
                                const shop = shops[shopIndex];

                                return (
                                    <tr
                                        key={shop.id}
                                        className="group border-t transition-colors hover:bg-secondary"
                                    >
                                        <th
                                            scope="row"
                                            className="sticky left-0 z-10 bg-card px-3 py-3 text-left font-normal transition-colors group-hover:bg-secondary md:px-4"
                                        >
                                            <div className="flex flex-col items-start gap-1.5">
                                                <Link
                                                    href={
                                                        show({
                                                            shop: shop.slug,
                                                        }).url
                                                    }
                                                    className="inline-flex min-h-11 items-center font-display font-semibold text-foreground hover:underline"
                                                >
                                                    {shop.name}
                                                </Link>
                                                <OpenStatusBadge
                                                    state={shop.openState}
                                                />
                                            </div>
                                        </th>
                                        {rows.map((row, rowIndex) => (
                                            <td
                                                key={rowKey(row)}
                                                className="px-3 py-3 text-left whitespace-nowrap tabular-nums md:px-4"
                                            >
                                                <PriceCell
                                                    price={
                                                        row.prices[shopIndex]
                                                    }
                                                    mark={row.marks[shopIndex]}
                                                    cheapest={cheapestByRow[
                                                        rowIndex
                                                    ].has(shopIndex)}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {scroll.hasMoreOnRight && (
                    <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-card to-transparent"
                    />
                )}
            </div>
            {shownIndices.length < shopIndices.length && (
                <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 self-center"
                    onClick={() => setLimit(limit + PAGE_SIZE)}
                >
                    Tampilkan lebih banyak (
                    {shopIndices.length - shownIndices.length} lagi)
                </Button>
            )}
            {footnotes.length > 0 && (
                <ul className="flex flex-col gap-0.5 text-sm text-muted-foreground">
                    {footnotes.map((footnote) => (
                        <li key={footnote.key}>* {footnote.text}</li>
                    ))}
                </ul>
            )}
            {scroll.scrollable && (
                <p className="text-sm text-muted-foreground">
                    Geser tabel ke samping untuk melihat kolom lainnya.
                </p>
            )}
        </div>
    );
}
