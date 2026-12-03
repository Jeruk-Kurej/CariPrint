import { formatRupiah } from '@/lib/format';
import type { PriceMark } from '@/lib/compare';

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

    return (
        <span
            className={`inline-block rounded-sm px-1.5 font-display text-base font-bold md:text-lg ${cheapest ? 'bg-highlight text-highlight-foreground' : ''}`}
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
    );
}
