/** Arti semua tanda di tabel, ditulis sekali di sini supaya tidak diulang di tiap sel. */
export function CompareLegend() {
    return (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <li>
                <span className="rounded-sm bg-highlight px-1.5 font-bold text-highlight-foreground">
                    Kuning
                </span>{' '}
                termurah
            </li>
            <li>
                <span className="font-semibold text-price-estimated">≈</span>{' '}
                perkiraan, belum dicek
            </li>
            <li>* ada catatan</li>
            <li>Tanpa label status = buka</li>
        </ul>
    );
}
