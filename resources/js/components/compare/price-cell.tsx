import { EstimateMark } from '@/components/directory/price-source-badge';
import { formatRupiah } from '@/lib/format';
import type { PriceMark } from '@/lib/compare';
import { cn } from '@/lib/utils';

/**
 * Harga dengan berat biasa supaya kolom tidak terasa seperti dinding angka. Yang termurah cukup diberi sorot kuning
 * dan perkiraan cukup diberi ≈; artinya dijelaskan sekali di legenda tabel, tidak ditulis ulang di tiap sel.
 */
export function PriceCell({
    price,
    mark,
    cheapest,
}: {
    price: number | null;
    mark: PriceMark | null;
    cheapest: boolean;
}) {
    if (price === null) {
        return (
            <span className="flex min-h-11 items-center text-muted-foreground">
                –
            </span>
        );
    }

    return (
        <span className="flex min-h-11 flex-col items-start justify-center gap-0.5">
            <span
                className={cn(
                    'text-base tabular-nums',
                    cheapest
                        ? '-ml-1.5 rounded-md bg-highlight px-1.5 font-display font-extrabold text-highlight-foreground'
                        : 'font-medium text-foreground',
                )}
            >
                {mark?.estimated && <EstimateMark />}{' '}
                {mark?.startsFrom && (
                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                        mulai
                    </span>
                )}
                {formatRupiah(price)}
                {cheapest && <span className="sr-only">, termurah</span>}
            </span>
            {mark?.note && (
                <span className="block w-28 text-xs leading-snug whitespace-normal text-muted-foreground md:w-36">
                    {mark.note}
                </span>
            )}
        </span>
    );
}
