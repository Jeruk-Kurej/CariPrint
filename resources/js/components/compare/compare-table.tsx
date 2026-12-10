import { Link } from '@inertiajs/react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useState } from 'react';
import {
    CompareHead,
    NAME_WIDTH,
    STICKY_EDGE,
} from '@/components/compare/compare-head';
import { CompareLegend } from '@/components/compare/compare-legend';
import { CompareToggle } from '@/components/compare/compare-toggle';
import { PriceCell } from '@/components/compare/price-cell';
import { OpenStatusText } from '@/components/directory/open-status-badge';
import { Button } from '@/components/ui/button';
import { useColumnSnap } from '@/hooks/use-column-snap';
import { useFullscreen } from '@/hooks/use-fullscreen';
import { useScrollHint } from '@/hooks/use-scroll-hint';
import { cheapestForVisible, rowKey, sortByPrice } from '@/lib/compare';
import type { CompareRow } from '@/lib/compare';
import { cn } from '@/lib/utils';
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
 * Satu baris per tempat printing, satu kolom per layanan di tab yang dipilih. Judul kolom bisa ditekan untuk
 * mengurutkan dari yang termurah. Barisnya dimunculkan bertahap supaya ratusan tempat tetap ringan di HP.
 * Tingginya dibatasi supaya judul kolom dan garis geser selalu kelihatan.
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
    const { expanded, open, close, slotRef, frameRef } = useFullscreen({
        detach: false,
    });
    const scroll = useScrollHint<HTMLDivElement>();
    const snap = useColumnSnap(scroll.ref);
    const [limit, setLimit] = useState(PAGE_SIZE);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const sortRow = rows.find((row) => rowKey(row) === sortKey);
    const ordered = sortRow ? sortByPrice(sortRow, shopIndices) : shopIndices;
    const shownIndices = ordered.slice(0, limit);
    const cheapestByRow = rows.map((row) =>
        cheapestForVisible(row, shopIndices),
    );

    return (
        <div ref={slotRef} className="flex flex-col gap-3">
            <div
                ref={frameRef}
                className={cn(
                    'flex flex-col gap-3',
                    expanded &&
                        'fixed inset-0 z-[2000] bg-background p-3 sm:p-5',
                )}
            >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    {expanded && (
                        <p className="font-display text-lg font-bold">
                            Bandingkan harga · {shopIndices.length} tempat
                        </p>
                    )}
                    <CompareLegend scrollable={scroll.scrollable} sortable />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-11 gap-1.5"
                        aria-pressed={expanded}
                        onClick={expanded ? close : open}
                    >
                        {expanded ? (
                            <>
                                <Minimize2 className="size-4" aria-hidden />
                                Tutup
                            </>
                        ) : (
                            <>
                                <Maximize2 className="size-4" aria-hidden />
                                Perbesar tabel
                            </>
                        )}
                    </Button>
                </div>
                <div
                    className={cn(
                        'relative overflow-hidden paper-card',
                        expanded && 'min-h-0 flex-1',
                    )}
                >
                    <div
                        ref={scroll.ref}
                        className={cn(
                            'scrollbar-visible max-w-full snap-x snap-mandatory overflow-auto [contain:paint]',
                            expanded ? 'h-full' : 'max-h-[70dvh]',
                        )}
                        style={{ scrollPaddingLeft: snap.stickyWidth }}
                    >
                        <table className="w-full border-collapse text-sm">
                            <CompareHead
                                rows={rows}
                                shopCount={shopIndices.length}
                                scrolled={snap.scrolled}
                                endSpace={snap.endSpace}
                                sortKey={sortRow ? sortKey : null}
                                onSort={(key) =>
                                    setSortKey(key === sortKey ? null : key)
                                }
                            />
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
                                                className={cn(
                                                    'sticky left-0 z-10 bg-card px-2 py-1.5 text-left font-normal transition-colors group-hover:bg-secondary md:px-4',
                                                    snap.scrolled &&
                                                        STICKY_EDGE,
                                                )}
                                            >
                                                <div
                                                    className={`flex items-center gap-2 ${NAME_WIDTH}`}
                                                >
                                                    <CompareToggle
                                                        shop={{
                                                            slug: shop.slug,
                                                            name: shop.name,
                                                        }}
                                                    />
                                                    <div className="flex min-w-0 flex-col items-start">
                                                        <Link
                                                            href={
                                                                show({
                                                                    shop: shop.slug,
                                                                }).url
                                                            }
                                                            title={shop.name}
                                                            className="font-display leading-tight font-semibold text-foreground hover:underline"
                                                        >
                                                            <span className="line-clamp-2 break-words">
                                                                {shop.name}
                                                            </span>
                                                        </Link>
                                                        <OpenStatusText
                                                            state={
                                                                shop.openState
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            </th>
                                            {rows.map((row, rowIndex) => (
                                                <td
                                                    key={rowKey(row)}
                                                    className="snap-start px-2 py-1.5 text-left align-middle whitespace-nowrap md:px-4"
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
                                            {snap.endSpace > 0 && (
                                                <td
                                                    aria-hidden
                                                    data-end
                                                    className="p-0"
                                                />
                                            )}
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
            </div>
        </div>
    );
}
