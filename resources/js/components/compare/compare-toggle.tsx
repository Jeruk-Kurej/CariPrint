import { Check, Plus } from 'lucide-react';
import { useComparePicks } from '@/hooks/use-compare-picks';
import type { PickedShop } from '@/hooks/use-compare-picks';
import { cn } from '@/lib/utils';

/** Tombol untuk memasukkan atau mengeluarkan satu tempat dari daftar yang dibandingkan. */
export function CompareToggle({ shop }: { shop: PickedShop }) {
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
                'inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40',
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
        </button>
    );
}
