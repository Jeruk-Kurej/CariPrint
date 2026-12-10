import { Link } from '@inertiajs/react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useComparePicks } from '@/hooks/use-compare-picks';
import { pickedUrl } from '@/lib/compare';

/**
 * Baki di bawah layar selama ada tempat yang dipilih: nama tempatnya dan tombol untuk membandingkan.
 * Ruang kosong di belakangnya menjaga isi halaman paling bawah tidak tertutup.
 */
export function CompareTray() {
    const { picks, limit, remove, clear } = useComparePicks();

    if (picks.length === 0) {
        return null;
    }

    return (
        <>
            <div aria-hidden className="h-24" />
            <section
                aria-label="Tempat yang dipilih untuk dibandingkan"
                className="pointer-events-none fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4"
            >
                <div className="pointer-events-auto mx-auto flex max-w-3xl items-center gap-2 paper-card p-2.5 shadow-lg sm:gap-3 sm:p-3">
                    <ul className="hidden min-w-0 flex-1 flex-wrap gap-2 sm:flex">
                        {picks.map((pick) => (
                            <li
                                key={pick.slug}
                                className="inline-flex max-w-52 items-center gap-0.5 rounded-full bg-muted py-0.5 pr-0.5 pl-3 text-sm font-semibold"
                            >
                                <span className="truncate">{pick.name}</span>
                                <button
                                    type="button"
                                    onClick={() => remove(pick.slug)}
                                    aria-label={`Hapus ${pick.name} dari perbandingan`}
                                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-card"
                                >
                                    <X className="size-4" aria-hidden />
                                </button>
                            </li>
                        ))}
                    </ul>
                    <p className="min-w-0 flex-1 pl-1 text-sm font-semibold sm:hidden">
                        {picks.length}/{limit} tempat
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        className="min-h-11 shrink-0"
                        onClick={clear}
                    >
                        Hapus
                    </Button>
                    {picks.length < 2 ? (
                        <Button type="button" disabled className="min-h-11">
                            Pilih 1 lagi
                        </Button>
                    ) : (
                        <Button asChild className="min-h-11 shrink-0">
                            <Link
                                href={pickedUrl(picks.map((pick) => pick.slug))}
                            >
                                Bandingkan ({picks.length})
                            </Link>
                        </Button>
                    )}
                </div>
            </section>
        </>
    );
}
