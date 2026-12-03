import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { CompareLegend } from '@/components/compare/compare-legend';
import { PriceCell } from '@/components/compare/price-cell';
import { PriceNotes } from '@/components/compare/price-notes';
import { OpenStatusBadge } from '@/components/directory/open-status-badge';
import { Button } from '@/components/ui/button';
import { useScrollHint } from '@/hooks/use-scroll-hint';
import {
    cheapestForVisible,
    rowDetail,
    rowKey,
    serviceGroups,
} from '@/lib/compare';
import type { CompareRow } from '@/lib/compare';
import { serviceLabel, unitLabel } from '@/lib/labels';
import { show } from '@/routes/directory';
import type { OpenState } from '@/types';

const PAGE_SIZE = 50;

/** Lebar kolom nama dan posisi menempel judul layanan harus diubah berpasangan. */
const NAME_WIDTH = 'w-24 md:w-56';
const GROUP_LABEL_OFFSET = 'left-30 md:left-68';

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
 * Kalau kolomnya tidak muat, tabel bisa digeser dan ada bayangan petunjuk di tepi kanan.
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

    return (
        <div className="flex flex-col gap-3">
            <CompareLegend />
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
                                    rowSpan={2}
                                    className="sticky left-0 z-10 bg-muted px-2 py-2 align-bottom font-medium text-muted-foreground md:px-4"
                                >
                                    <span className={`block ${NAME_WIDTH}`}>
                                        {shopIndices.length} tempat
                                    </span>
                                </th>
                                {serviceGroups(rows).map((group) => (
                                    <th
                                        key={group.key}
                                        scope="colgroup"
                                        colSpan={group.span}
                                        className="border-l px-2 pt-3 pb-1 font-display font-semibold whitespace-nowrap text-foreground md:px-4"
                                    >
                                        <span
                                            className={`sticky inline-block ${GROUP_LABEL_OFFSET}`}
                                        >
                                            {serviceLabel(group.service)}{' '}
                                            <span className="font-sans text-xs font-normal text-muted-foreground">
                                                {unitLabel(group.unit)}
                                            </span>
                                        </span>
                                    </th>
                                ))}
                            </tr>
                            <tr className="bg-muted text-left">
                                {rows.map((row) => (
                                    <th
                                        key={rowKey(row)}
                                        scope="col"
                                        className="min-w-24 px-2 pb-2 text-xs font-normal text-muted-foreground md:px-4 md:whitespace-nowrap"
                                    >
                                        {rowDetail(row)}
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
                                            className="sticky left-0 z-10 bg-card px-2 py-2 text-left font-normal transition-colors group-hover:bg-secondary md:px-4"
                                        >
                                            <div className="flex flex-col items-start gap-1">
                                                <Link
                                                    href={
                                                        show({
                                                            shop: shop.slug,
                                                        }).url
                                                    }
                                                    title={shop.name}
                                                    className={`flex min-h-11 items-center font-display font-semibold text-foreground hover:underline ${NAME_WIDTH}`}
                                                >
                                                    <span className="line-clamp-3 break-words md:line-clamp-2">
                                                        {shop.name}
                                                    </span>
                                                </Link>
                                                {shop.openState !== 'open' && (
                                                    <OpenStatusBadge
                                                        state={shop.openState}
                                                    />
                                                )}
                                            </div>
                                        </th>
                                        {rows.map((row, rowIndex) => (
                                            <td
                                                key={rowKey(row)}
                                                className="px-2 py-2 text-left whitespace-nowrap tabular-nums md:px-4"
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
            <PriceNotes rows={rows} shops={shops} shopIndices={shownIndices} />
        </div>
    );
}
