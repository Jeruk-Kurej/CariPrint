import { Link } from '@inertiajs/react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useState } from 'react';
import {
    CompareHead,
    NAME_WIDTH,
    STICKY_EDGE,
} from '@/components/compare/compare-head';
import { CompareLegend } from '@/components/compare/compare-legend';
import { PriceCell } from '@/components/compare/price-cell';
import { OpenStatusBadge } from '@/components/directory/open-status-badge';
import { Button } from '@/components/ui/button';
import { useColumnSnap } from '@/hooks/use-column-snap';
import { useFullscreen } from '@/hooks/use-fullscreen';
import { useScrollHint } from '@/hooks/use-scroll-hint';
import { cheapestForVisible, rowKey } from '@/lib/compare';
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
 * Satu baris per tempat printing, satu kolom per layanan. Dengan orientasi ini,
 * penambahan tempat baru selalu memanjang ke bawah, bukan melebar ke kanan.
 * Barisnya dimunculkan bertahap supaya ratusan tempat tetap ringan di HP.
 * Tingginya dibatasi supaya judul kolom dan garis geser selalu kelihatan. Kalau kolomnya tidak muat,
 * tabel bisa digeser per kolom dan ada bayangan petunjuk di tepi kanan. Tombol "Perbesar tabel" membukanya
 * memenuhi layar, untuk melihat banyak kolom dan baris sekaligus.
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
    const { expanded, open, slotRef, frameRef } = useFullscreen();
    const scroll = useScrollHint<HTMLDivElement>();
    const snap = useColumnSnap(scroll.ref);
    const [limit, setLimit] = useState(PAGE_SIZE);
    const shownIndices = shopIndices.slice(0, limit);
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
                    <CompareLegend scrollable={scroll.scrollable} />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-11 gap-1.5"
                        aria-pressed={expanded}
                        data-fullscreen-close
                        onClick={() => !expanded && open()}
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
                                                    'sticky left-0 z-10 bg-card px-2 py-2 text-left align-top font-normal transition-colors group-hover:bg-secondary md:px-4',
                                                    snap.scrolled &&
                                                        STICKY_EDGE,
                                                )}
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
                                                    {shop.openState !==
                                                        'open' && (
                                                        <OpenStatusBadge
                                                            state={
                                                                shop.openState
                                                            }
                                                            size="sm"
                                                        />
                                                    )}
                                                </div>
                                            </th>
                                            {rows.map((row, rowIndex) => (
                                                <td
                                                    key={rowKey(row)}
                                                    className="snap-start px-2 py-2 text-left align-top whitespace-nowrap tabular-nums md:px-4"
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
