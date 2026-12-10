import { Check, Plus } from 'lucide-react';
import { useComparePicks } from '@/hooks/use-compare-picks';
import type { PickedShop } from '@/hooks/use-compare-picks';
import { cn } from '@/lib/utils';

const looks = {
    pill: 'relative z-10 min-h-9 gap-1 rounded-full px-3 text-sm',
    icon: 'size-9 shrink-0 rounded-full',
};

/** Tombol untuk memasukkan atau mengeluarkan satu tempat dari daftar yang dibandingkan. */
export function CompareToggle({
    shop,
    look = 'pill',
}: {
    shop: PickedShop;
    look?: keyof typeof looks;
}) {
    const { isPicked, isFull, limit, toggle } = useComparePicks();
    const picked = isPicked(shop.slug);
    const blocked = isFull && !picked;
    const hint = blocked
        ? `Paling banyak ${limit} tempat. Hapus salah satu dulu.`
        : picked
          ? `Keluarkan ${shop.name} dari perbandingan`
          : `Bandingkan ${shop.name}`;

    return (
        <button
            type="button"
            aria-pressed={picked}
            aria-label={hint}
            title={hint}
            disabled={blocked}
            onClick={() => toggle(shop)}
            className={cn(
                'inline-flex items-center justify-center border-2 font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
                looks[look],
                picked
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-foreground/20 bg-card text-foreground hover:border-primary',
            )}
        >
            {picked ? (
                <Check className="size-4" aria-hidden />
            ) : (
                <Plus className="size-4" aria-hidden />
            )}
            {look === 'pill' && (picked ? 'Dibandingkan' : 'Bandingkan')}
        </button>
    );
}
