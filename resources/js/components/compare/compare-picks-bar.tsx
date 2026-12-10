import { Link } from '@inertiajs/react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useComparePicks } from '@/hooks/use-compare-picks';
import { pickedUrl } from '@/lib/compare';

/**
 * Tempat yang sedang dipilih untuk dibandingkan, ditaruh di atas daftar sebagai bagian halaman (tidak melayang),
 * supaya tidak menutupi isi. Tidak tampil kalau belum ada yang dipilih.
 */
export function ComparePicksBar() {
    const { picks, limit, remove, clear } = useComparePicks();

    if (picks.length === 0) {
        return null;
    }

    return (
        <section
            aria-label="Tempat yang dipilih untuk dibandingkan"
            className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-primary/40 bg-card/70 p-2 sm:gap-3"
        >
            <span className="pl-1 text-sm font-semibold">
                <span className="sm:hidden">
                    {picks.length}/{limit} dipilih
                </span>
                <span className="hidden sm:inline">
                    Dibandingkan {picks.length}/{limit}
                </span>
            </span>
            <ul className="hidden min-w-0 flex-1 flex-wrap gap-2 sm:flex">
                {picks.map((pick) => (
                    <li
                        key={pick.slug}
                        className="inline-flex max-w-52 items-center gap-0.5 rounded-full bg-muted py-0.5 pr-0.5 pl-3 text-sm font-medium"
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
            <div className="ml-auto flex items-center gap-1">
                <Button
                    type="button"
                    variant="ghost"
                    className="min-h-11"
                    onClick={clear}
                >
                    Hapus
                </Button>
                {picks.length < 2 ? (
                    <Button type="button" disabled className="min-h-11">
                        Pilih 1 lagi
                    </Button>
                ) : (
                    <Button asChild className="min-h-11">
                        <Link href={pickedUrl(picks.map((pick) => pick.slug))}>
                            Bandingkan
                        </Link>
                    </Button>
                )}
            </div>
        </section>
    );
}
