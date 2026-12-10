import { Link } from '@inertiajs/react';
import { Clock, MapPin, MessageCircle, Navigation } from 'lucide-react';
import { OpenStatusBadge } from '@/components/directory/open-status-badge';
import { SourcedPrice } from '@/components/directory/price-source-badge';
import { formatDistance, formatRupiah, shortAddress } from '@/lib/format';
import { serviceLabel } from '@/lib/labels';
import { directionsUrl } from '@/lib/maps';
import { whatsappUrl } from '@/lib/whatsapp';
import { show } from '@/routes/directory';
import type { OpenState } from '@/types';

export type Estimate = {
    name: string;
    slug: string;
    address: string;
    openState: OpenState;
    todayHours: string;
    latitude: number;
    longitude: number;
    distanceKm: number | null;
    distanceByRoad: boolean;
    total: number | null;
    isMinimum: boolean;
    isEstimated: boolean;
    missing: string[];
    cheapest: boolean;
    whatsapp: string | null;
    whatsappMessage: string | null;
};

function missingLabel(missing: string[]): string {
    const names = missing.map((key) =>
        key.startsWith('print-')
            ? key === 'print-color'
                ? 'print warna'
                : 'print hitam-putih'
            : serviceLabel(key).toLowerCase(),
    );

    return `Harga ${names.join(', ')} belum tersedia`;
}

const actionLink =
    'relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-foreground/15 bg-card px-3 text-sm font-semibold hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/** Satu tempat di hasil estimasi. Seluruh baris membuka halaman tempat, tombol Rute membuka Google Maps, tombol WhatsApp membawa pesan yang sudah ditulis. */
export function EstimateRow({ shop }: { shop: Estimate }) {
    return (
        <li className="relative flex flex-col gap-3 px-4 py-3.5 hover:bg-accent">
            <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-display text-base font-semibold">
                            <Link
                                href={show({ shop: shop.slug }).url}
                                className="after:absolute after:inset-0"
                            >
                                {shop.name}
                            </Link>
                        </p>
                        {shop.cheapest && (
                            <span className="rounded-sm bg-highlight px-1.5 py-0.5 text-xs font-semibold text-highlight-foreground">
                                Termurah
                            </span>
                        )}
                    </div>
                    <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                        <MapPin
                            className="size-3.5 shrink-0 text-primary"
                            aria-hidden
                        />
                        <span className="truncate">
                            {shortAddress(shop.address)}
                        </span>
                        {shop.distanceKm !== null && (
                            <span className="shrink-0 font-medium text-foreground tabular-nums">
                                {'· '}
                                {formatDistance(
                                    shop.distanceKm,
                                    shop.distanceByRoad,
                                )}
                            </span>
                        )}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <OpenStatusBadge state={shop.openState} />
                        <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="size-3.5" aria-hidden />
                            {shop.todayHours}
                        </span>
                    </div>
                    {shop.total === null && (
                        <p className="text-xs text-muted-foreground">
                            {missingLabel(shop.missing)}
                        </p>
                    )}
                </div>
                {shop.total !== null && (
                    <div className="shrink-0">
                        <SourcedPrice
                            source={shop.isEstimated ? 'estimated' : 'verified'}
                        >
                            <span
                                className={`rounded-sm px-1.5 font-display text-lg font-bold tabular-nums ${shop.cheapest ? 'bg-highlight text-highlight-foreground' : ''}`}
                            >
                                {shop.isMinimum && (
                                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                                        mulai
                                    </span>
                                )}
                                {formatRupiah(shop.total)}
                            </span>
                        </SourcedPrice>
                    </div>
                )}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
                <a
                    href={directionsUrl(shop.latitude, shop.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={actionLink}
                >
                    <Navigation className="size-4" aria-hidden />
                    Rute
                    <span className="sr-only"> di Google Maps (tab baru)</span>
                </a>
                {shop.whatsapp && shop.whatsappMessage && (
                    <a
                        href={whatsappUrl(shop.whatsapp, shop.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={actionLink}
                    >
                        <MessageCircle className="size-4" aria-hidden />
                        Tanya via WA
                        <span className="sr-only"> (tab baru)</span>
                    </a>
                )}
            </div>
        </li>
    );
}
