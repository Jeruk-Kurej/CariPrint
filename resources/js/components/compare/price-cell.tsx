import { formatRupiah } from '@/lib/format';
import type { PriceMark } from '@/lib/compare';
import { cn } from '@/lib/utils';

/**
 * Harga dengan berat biasa supaya kolom tidak terasa seperti dinding angka. Hanya yang termurah diberi warna
 * dan label, jadi mata langsung jatuh ke sana.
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
                        ? 'font-bold text-status-open'
                        : 'font-medium text-foreground',
                )}
            >
                {mark?.startsFrom && (
                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                        mulai
                    </span>
                )}
                {formatRupiah(price)}
            </span>
            {cheapest && (
                <span className="rounded-sm bg-status-open/10 px-1.5 text-xs font-bold text-status-open">
                    Termurah
                </span>
            )}
            {mark?.estimated && (
                <span className="text-xs text-muted-foreground">Perkiraan</span>
            )}
            {mark?.note && (
                <span className="block w-28 text-xs leading-snug whitespace-normal text-muted-foreground md:w-36">
                    {mark.note}
                </span>
            )}
        </span>
    );
}
