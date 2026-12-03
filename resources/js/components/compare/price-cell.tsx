import { formatRupiah } from '@/lib/format';
import type { PriceMark } from '@/lib/compare';

/** Harga terverifikasi tampil tebal. Harga perkiraan lebih redup dan selalu diberi tulisan "Perkiraan". */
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
        return <span className="text-muted-foreground">–</span>;
    }

    const tone = mark?.estimated
        ? 'font-medium text-price-estimated'
        : 'font-bold';

    return (
        <span className="flex flex-col items-start">
            <span
                className={`rounded-sm px-1.5 font-display text-lg ${tone} ${cheapest ? 'bg-highlight text-highlight-foreground' : ''}`}
            >
                {mark?.startsFrom && (
                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                        mulai
                    </span>
                )}
                {formatRupiah(price)}
                {mark?.note && (
                    <>
                        <span aria-hidden>*</span>
                        <span className="sr-only">, catatan: {mark.note}</span>
                    </>
                )}
                {cheapest && <span className="sr-only">, paling murah</span>}
            </span>
            {mark?.estimated && (
                <span className="px-1.5 text-xs text-price-estimated">
                    Perkiraan
                </span>
            )}
        </span>
    );
}
