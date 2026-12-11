import { SourcedPrice } from '@/components/directory/price-source-badge';
import { formatRupiah } from '@/lib/format';
import { choiceLabel, priceFor } from '@/lib/price-choice';
import type { PriceChoice } from '@/lib/price-choice';
import type { ShopSummary } from '@/types';

/** Baris harga di pamflet: keterangan di kiri, print termurah untuk pilihan kertas dan warna beserta asalnya di kanan. */
export function FlyerPrice({
    shop,
    choice,
}: {
    shop: ShopSummary;
    choice: PriceChoice;
}) {
    const price = priceFor(shop, choice);
    const label = choiceLabel(choice);

    return (
        <div className="flex min-h-14 items-center justify-between gap-2 px-4 py-2.5 sm:py-3">
            {price === null ? (
                <span className="text-xs font-medium text-foreground/70">
                    {label
                        ? `Harga ${label} belum ada`
                        : 'Harga belum tersedia'}
                </span>
            ) : (
                <>
                    <span className="text-xs font-medium text-foreground/70">
                        {price.source === 'estimated' && 'Perkiraan '}
                        {price.source === 'estimated' ? 'print' : 'Print'}{' '}
                        {label && `${label} `}mulai dari
                    </span>
                    <SourcedPrice source={price.source} estimateMark={false}>
                        <span className="rounded-sm bg-highlight px-1.5 font-display text-lg font-extrabold tabular-nums sm:text-xl">
                            {formatRupiah(price.price)}
                        </span>
                    </SourcedPrice>
                </>
            )}
        </div>
    );
}
