import { Link } from '@inertiajs/react';
import { Fragment, useState } from 'react';
import { CompareLegend } from '@/components/compare/compare-legend';
import { EstimateDivider } from '@/components/compare/estimate-divider';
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

export type CompareShop = {
    id: number;
    name: string;
    address: string;
    slug: string;
    openState: OpenState;
    estimatedOnly: boolean;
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
    const firstEstimated = shownIndices.find(
        (index) => shops[index].estimatedOnly,
    );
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
                                    className="sticky left-0 z-10 min-w-36 bg-muted px-3 py-2 align-bottom font-medium text-muted-foreground md:min-w-56 md:px-4"
                                >
                                    {shopIndices.length} tempat
                                </th>
                                {serviceGroups(rows).map((group) => (
                                    <th
                                        key={group.key}
                                        scope="colgroup"
                                        colSpan={group.span}
                                        className="border-l px-3 pt-3 pb-1 font-display font-semibold whitespace-nowrap text-foreground md:px-4"
                                    >
                                        {serviceLabel(group.service)}{' '}
                                        <span className="font-sans text-xs font-normal text-muted-foreground">
                                            {unitLabel(group.unit)}
                                        </span>
                                    </th>
                                ))}
                            </tr>
                            <tr className="bg-muted text-left">
                                {rows.map((row) => (
                                    <th
                                        key={rowKey(row)}
                                        scope="col"
                                        className="min-w-24 px-3 pb-2 text-xs font-normal text-muted-foreground md:px-4 md:whitespace-nowrap"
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
                                    <Fragment key={shop.id}>
                                        {shopIndex === firstEstimated && (
                                            <EstimateDivider
                                                columns={rows.length}
                                            />
                                        )}
                                        <tr className="group border-t transition-colors hover:bg-secondary">
                                            <th
                                                scope="row"
                                                className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-normal transition-colors group-hover:bg-secondary md:px-4"
                                            >
                                                <div className="flex flex-col items-start gap-1">
                                                    <Link
                                                        href={
                                                            show({
                                                                shop: shop.slug,
                                                            }).url
                                                        }
                                                        title={shop.name}
                                                        className="flex min-h-11 max-w-56 items-center font-display font-semibold text-foreground hover:underline"
                                                    >
                                                        <span className="line-clamp-2">
                                                            {shop.name}
                                                        </span>
                                                    </Link>
                                                    {shop.openState !==
                                                        'open' && (
                                                        <OpenStatusBadge
                                                            state={
                                                                shop.openState
                                                            }
                                                        />
                                                    )}
                                                </div>
                                            </th>
                                            {rows.map((row, rowIndex) => (
                                                <td
                                                    key={rowKey(row)}
                                                    className="px-3 py-2 text-left whitespace-nowrap tabular-nums md:px-4"
                                                >
                                                    <PriceCell
                                                        price={
                                                            row.prices[
                                                                shopIndex
                                                            ]
                                                        }
                                                        mark={
                                                            row.marks[shopIndex]
                                                        }
                                                        cheapest={cheapestByRow[
                                                            rowIndex
                                                        ].has(shopIndex)}
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    </Fragment>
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
