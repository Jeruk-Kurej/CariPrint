/** Satu pembatas sebelum tempat yang semua harganya perkiraan, supaya tulisannya tidak diulang di tiap baris. */
export function EstimateDivider({ columns }: { columns: number }) {
    return (
        <tr className="border-t bg-secondary">
            <th
                scope="colgroup"
                className="sticky left-0 z-10 bg-secondary px-3 py-2 text-left font-display font-semibold text-foreground md:px-4"
            >
                Perkiraan
                <span className="block font-sans text-xs font-normal text-muted-foreground">
                    belum dicek
                </span>
            </th>
            <td colSpan={columns} />
        </tr>
    );
}
