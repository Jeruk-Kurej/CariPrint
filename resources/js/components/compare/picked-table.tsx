import { Link } from '@inertiajs/react';
import { MessageCircle, Navigation, X } from 'lucide-react';
import { Fragment } from 'react';
import { CompareLegend } from '@/components/compare/compare-legend';
import type { CompareShop } from '@/components/compare/compare-table';
import { PriceCell } from '@/components/compare/price-cell';
import { OpenStatusText } from '@/components/directory/open-status-badge';
import { rowDetail, rowKey, serviceGroups } from '@/lib/compare';
import type { CompareRow } from '@/lib/compare';
import { serviceLabel, unitLabel } from '@/lib/labels';
import { directionsUrl } from '@/lib/maps';
import { whatsappUrl } from '@/lib/whatsapp';
import { show } from '@/routes/directory';

export type PickedShopColumn = CompareShop & {
    whatsapp: string | null;
    latitude: number;
    longitude: number;
};

const LABEL_CELL =
    'sticky left-0 z-10 w-24 bg-card px-2 text-left align-middle text-xs font-medium text-muted-foreground md:w-44 md:px-4 md:text-sm';
const SHOP_CELL =
    'min-w-[calc((100vw-9rem)/2)] snap-start px-3 align-middle md:min-w-40 md:px-4';
const contact =
    'inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 border-foreground/15 px-3 text-sm font-semibold hover:border-primary';

/**
 * Tempat pilihan sebagai kolom dan layanan sebagai baris, seperti tabel perbandingan produk. Di HP dua tempat
 * terlihat sekaligus dan sisanya digeser. Kolom layanan tetap menempel di kiri.
 */
export function PickedTable({
    shops,
    rows,
    onRemove,
}: {
    shops: PickedShopColumn[];
    rows: CompareRow[];
    onRemove: (slug: string) => void;
}) {
    let offset = 0;
    const hasEstimates = rows.some((row) =>
        row.marks.some((mark) => mark?.estimated),
    );

    return (
        <div className="flex flex-col gap-3">
            <CompareLegend scrollable={false} estimates={hasEstimates} />
            <div className="overflow-hidden paper-card">
                <div className="scrollbar-visible max-w-full snap-x snap-mandatory scroll-pl-28 overflow-x-auto [contain:paint] md:scroll-pl-52">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-muted">
                                <th
                                    scope="col"
                                    className={`${LABEL_CELL} bg-muted py-3 align-bottom`}
                                >
                                    Layanan
                                </th>
                                {shops.map((shop) => (
                                    <th
                                        key={shop.id}
                                        scope="col"
                                        className={`${SHOP_CELL} py-3 text-left align-top`}
                                    >
                                        <div className="flex items-start justify-between gap-1">
                                            <Link
                                                href={
                                                    show({ shop: shop.slug })
                                                        .url
                                                }
                                                className="font-display text-base leading-tight font-bold hover:underline"
                                            >
                                                <span className="line-clamp-3 break-words">
                                                    {shop.name}
                                                </span>
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onRemove(shop.slug)
                                                }
                                                aria-label={`Hapus ${shop.name} dari perbandingan`}
                                                title="Hapus dari perbandingan"
                                                className="-mt-1.5 -mr-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-card hover:text-foreground"
                                            >
                                                <X
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                            </button>
                                        </div>
                                        <OpenStatusText
                                            state={shop.openState}
                                        />
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {serviceGroups(rows).map((group) => {
                                const groupRows = rows.slice(
                                    offset,
                                    offset + group.span,
                                );
                                offset += group.span;

                                return (
                                    <Fragment key={group.key}>
                                        <tr className="border-t bg-muted/50">
                                            <th
                                                scope="colgroup"
                                                colSpan={shops.length + 1}
                                                className="px-3 py-2 text-left md:px-4"
                                            >
                                                <span className="sticky left-3 font-display font-semibold">
                                                    {serviceLabel(
                                                        group.service,
                                                    )}{' '}
                                                    <span className="font-sans text-xs font-normal text-muted-foreground">
                                                        {unitLabel(group.unit)}
                                                    </span>
                                                </span>
                                            </th>
                                        </tr>
                                        {groupRows.map((row) => (
                                            <tr
                                                key={rowKey(row)}
                                                className="border-t"
                                            >
                                                <th
                                                    scope="row"
                                                    className={`${LABEL_CELL} py-1.5`}
                                                >
                                                    {(
                                                        rowDetail(row) ||
                                                        serviceLabel(
                                                            row.service,
                                                        )
                                                    )
                                                        .split(' · ')
                                                        .map((part, index) => (
                                                            <span
                                                                key={part}
                                                                className={
                                                                    index === 0
                                                                        ? 'block font-semibold whitespace-nowrap text-foreground'
                                                                        : 'block whitespace-nowrap'
                                                                }
                                                            >
                                                                {part}
                                                            </span>
                                                        ))}
                                                </th>
                                                {shops.map((shop, column) => (
                                                    <td
                                                        key={shop.id}
                                                        className={`${SHOP_CELL} py-1.5`}
                                                    >
                                                        <PriceCell
                                                            price={
                                                                row.prices[
                                                                    column
                                                                ]
                                                            }
                                                            mark={
                                                                row.marks[
                                                                    column
                                                                ]
                                                            }
                                                            cheapest={row.cheapest.includes(
                                                                column,
                                                            )}
                                                        />
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </Fragment>
                                );
                            })}
                            <tr className="border-t bg-muted/50">
                                <th
                                    scope="row"
                                    className={`${LABEL_CELL} bg-muted py-3`}
                                >
                                    Hubungi
                                </th>
                                {shops.map((shop) => (
                                    <td
                                        key={shop.id}
                                        className={`${SHOP_CELL} py-3`}
                                    >
                                        <div className="flex flex-wrap gap-2">
                                            {shop.whatsapp && (
                                                <a
                                                    href={whatsappUrl(
                                                        shop.whatsapp,
                                                    )}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={contact}
                                                >
                                                    <MessageCircle
                                                        className="size-4"
                                                        aria-hidden
                                                    />
                                                    WhatsApp
                                                </a>
                                            )}
                                            <a
                                                href={directionsUrl(
                                                    shop.latitude,
                                                    shop.longitude,
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={contact}
                                            >
                                                <Navigation
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                                Rute
                                                <span className="sr-only">
                                                    {' '}
                                                    di Google Maps (tab baru)
                                                </span>
                                            </a>
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
