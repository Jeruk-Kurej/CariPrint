import { formatRupiah } from '@/lib/format';
import { PriceSourceBadge } from '@/components/directory/price-source-badge';
import type { PriceMark } from '@/lib/compare';

export function PriceCell({
    price,
    mark,
    cheapest,
    source = null,
}: {
    price: number | null;
    mark: PriceMark | null;
    cheapest: boolean;
    /** Kalau diisi, asal harga ikut ditampilkan: centang terverifikasi atau label Perkiraan. */
    source?: 'verified' | 'estimated' | null;
}) {
    if (price === null) {
        return (
            <span className="flex min-h-11 items-center text-muted-foreground">
                –
            </span>
        );
    }

    return (
        <>
            <span className="flex min-h-11 items-center gap-1.5">
                <span
                    className={`rounded-sm px-1.5 font-display text-base font-bold md:text-lg ${cheapest ? 'bg-highlight text-highlight-foreground' : ''}`}
                >
                    {mark?.startsFrom && (
                        <span className="mr-1 text-xs font-normal text-muted-foreground">
                            mulai
                        </span>
                    )}
                    {formatRupiah(price)}
                    {cheapest && (
                        <span className="sr-only">, paling murah</span>
                    )}
                </span>
                {source === 'verified' && <PriceSourceBadge source={source} />}
            </span>
            {source === 'estimated' && (
                <span className="-mt-1 mb-1 block px-1.5">
                    <PriceSourceBadge source={source} />
                </span>
            )}
            {mark?.note && (
                <span className="-mt-2 block w-28 px-1.5 text-xs leading-snug whitespace-normal text-muted-foreground md:w-36">
                    {mark.note}
                </span>
            )}
        </>
    );
}
