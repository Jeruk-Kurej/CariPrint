import { MoveHorizontal } from 'lucide-react';

/**
 * Arti tanda di tabel dan cara memakainya, ditulis sekali di sini supaya tidak diulang di tiap sel.
 * `sortable` untuk tabel yang judul kolomnya bisa diurutkan, `estimates` kalau ada harga perkiraan di dalamnya.
 */
export function CompareLegend({
    scrollable,
    sortable = false,
    estimates = false,
}: {
    scrollable: boolean;
    sortable?: boolean;
    estimates?: boolean;
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 [&>li+li]:border-l [&>li+li]:border-foreground/20 [&>li+li]:pl-3">
                <li>
                    <span className="mr-1.5 rounded-md bg-highlight px-1.5 font-display font-extrabold text-highlight-foreground">
                        Rp
                    </span>
                    paling murah
                </li>
                {estimates && (
                    <li>
                        <span
                            aria-hidden
                            className="font-display font-bold text-price-estimated"
                        >
                            ≈
                        </span>{' '}
                        = perkiraan, belum dikonfirmasi
                    </li>
                )}
                {sortable && (
                    <>
                        <li>Ketuk judul kolom untuk urutkan dari termurah</li>
                        <li>
                            Tekan + untuk pilih tempat yang mau dibandingkan
                        </li>
                    </>
                )}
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
