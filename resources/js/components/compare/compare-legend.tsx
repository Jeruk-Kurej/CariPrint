import { MoveHorizontal } from 'lucide-react';

/** Arti semua tanda di tabel, ditulis sekali di sini supaya tidak diulang di tiap sel. */
export function CompareLegend({ scrollable }: { scrollable: boolean }) {
    return (
        <div className="flex flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <ul className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-3">
                <li className="flex items-center gap-1.5">
                    <span
                        aria-hidden
                        className="rounded-sm bg-highlight px-1.5 font-display font-bold text-highlight-foreground"
                    >
                        Rp
                    </span>
                    Paling murah
                </li>
                <li className="border-l border-foreground/20 pl-2 sm:pl-3">
                    Toko tanpa label sedang buka
                </li>
            </ul>
            {scrollable && (
                <p className="flex items-center gap-1.5">
                    <MoveHorizontal aria-hidden className="size-4" />
                    Geser untuk lihat kolom lain
                </p>
            )}
        </div>
    );
}
