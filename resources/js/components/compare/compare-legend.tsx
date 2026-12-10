import { MoveHorizontal } from 'lucide-react';

/** Arti tanda di tabel dan cara memakainya, ditulis sekali di sini supaya tidak diulang di tiap sel. */
export function CompareLegend({ scrollable }: { scrollable: boolean }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <li className="flex items-center gap-1.5">
                    <span
                        aria-hidden
                        className="rounded-sm bg-status-open/10 px-1.5 text-xs font-bold text-status-open"
                    >
                        Termurah
                    </span>
                    paling murah di kolomnya
                </li>
                <li className="border-l border-foreground/20 pl-3">
                    Ketuk judul kolom untuk urutkan dari termurah
                </li>
                <li className="border-l border-foreground/20 pl-3">
                    Tekan + untuk pilih tempat yang mau dibandingkan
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
