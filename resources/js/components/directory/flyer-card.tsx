import { Link } from '@inertiajs/react';
import { MapPin, MessageCircle, Navigation, Scissors } from 'lucide-react';
import { CompareToggle } from '@/components/compare/compare-toggle';
import { Fastener, paperFor } from '@/components/directory/flyer-parts';
import { FlyerPrice } from '@/components/directory/flyer-price';
import { Tag } from '@/components/tag';
import { OpenStatusBadge } from '@/components/directory/open-status-badge';
import { formatDistance } from '@/lib/format';
import { directionsUrl } from '@/lib/maps';
import { anyPrice } from '@/lib/price-choice';
import type { PriceChoice } from '@/lib/price-choice';
import { offeredServiceGroups, serviceGroups } from '@/lib/shop-filter';
import { whatsappUrl } from '@/lib/whatsapp';
import { show } from '@/routes/directory';
import type { ShopSummary } from '@/types';

const tilts = [
    '-rotate-[1.2deg]',
    'rotate-[0.9deg]',
    '-rotate-[0.5deg]',
    'rotate-[1.4deg]',
];

type Props = {
    shop: ShopSummary;
    selected?: boolean;
    /** Kalau diisi, pamflet punya sobekan "Di peta" untuk menandai tempat ini di peta. */
    onSelect?: (id: number) => void;
    tilted?: boolean;
    /** Harga di pamflet mengikuti kertas dan warna ini. */
    priceChoice?: PriceChoice;
    /** Tampilkan tombol Bandingkan untuk memilih tempat ini ke daftar perbandingan. */
    comparable?: boolean;
};

const tab =
    'flex min-h-11 flex-1 flex-row items-center justify-center gap-1.5 px-1 py-2 text-sm font-semibold hover:bg-card/50 sm:min-h-12 sm:flex-col sm:gap-0.5 sm:px-2';

/**
 * Satu tempat print sebagai pamflet di papan pengumuman kampus. Bagian bawahnya
 * berisi harga, lalu sobekan WhatsApp, rute, dan penanda peta.
 */
export function FlyerCard({
    shop,
    selected = false,
    onSelect,
    tilted = true,
    priceChoice = anyPrice,
    comparable = false,
}: Props) {
    const paper = paperFor(shop.id);
    const tilt = tilted ? tilts[(shop.id * 3) % tilts.length] : '';

    return (
        <article
            className={`group relative flex flex-col rounded-sm text-foreground paper-shadow hover:z-10 hover:-translate-y-1 hover:rotate-0 motion-safe:transition-transform motion-safe:duration-200 ${paper} ${tilt} ${selected ? 'ring-2 ring-primary' : ''}`}
        >
            <Fastener id={shop.id} />
            <div className="flex flex-1 flex-col gap-1.5 p-3.5 pt-5 sm:gap-2 sm:p-4 sm:pt-5">
                <h3 className="font-display text-xl leading-tight font-extrabold sm:text-2xl">
                    <Link
                        href={show({ shop: shop.slug }).url}
                        className="after:absolute after:inset-0"
                    >
                        {shop.name}
                    </Link>
                </h3>
                <p className="line-clamp-1 text-sm text-foreground/70 sm:line-clamp-2">
                    {shop.address}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                    <OpenStatusBadge state={shop.openState} />
                    {shop.distanceKm !== null && (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold tabular-nums">
                            <MapPin className="size-3.5" aria-hidden />
                            {formatDistance(
                                shop.distanceKm,
                                shop.distanceByRoad,
                            )}
                        </span>
                    )}
                    {comparable && (
                        <span className="ml-auto">
                            <CompareToggle
                                shop={{ slug: shop.slug, name: shop.name }}
                            />
                        </span>
                    )}
                </div>
                <ul className="flex flex-wrap gap-1.5">
                    {offeredServiceGroups([shop]).map((group) => (
                        <li key={group}>
                            <Tag tone="paper" size="sm">
                                {serviceGroups[group].label}
                            </Tag>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="relative z-10 border-t-2 border-dashed border-foreground/25 bg-inherit">
                <Scissors
                    aria-hidden
                    className="absolute -top-[11px] left-3 size-5 rotate-0 bg-inherit px-0.5 text-foreground/55"
                />
                <FlyerPrice shop={shop} choice={priceChoice} />
                <div className="flex divide-x-2 divide-dashed divide-foreground/25 border-t-2 border-dashed border-foreground/25">
                    {shop.whatsapp && (
                        <a
                            href={whatsappUrl(shop.whatsapp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={tab}
                        >
                            <MessageCircle className="size-5" aria-hidden />
                            WhatsApp
                        </a>
                    )}
                    <a
                        href={directionsUrl(shop.latitude, shop.longitude)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={tab}
                    >
                        <Navigation className="size-5" aria-hidden />
                        Rute
                        <span className="sr-only">
                            {' '}
                            di Google Maps (tab baru)
                        </span>
                    </a>
                    {onSelect && (
                        <button
                            type="button"
                            onClick={() => onSelect(shop.id)}
                            aria-pressed={selected}
                            className={tab}
                        >
                            <MapPin className="size-5" aria-hidden />
                            Di peta
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}
