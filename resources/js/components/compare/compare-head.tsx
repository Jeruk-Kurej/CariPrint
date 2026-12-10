import { ArrowDown, ArrowUpDown } from 'lucide-react';
import { rowDetail, rowKey, serviceGroups } from '@/lib/compare';
import type { CompareRow } from '@/lib/compare';
import { serviceLabel, unitLabel } from '@/lib/labels';
import { cn } from '@/lib/utils';

/** Lebar kolom nama dan posisi menempel judul layanan harus diubah berpasangan. */
export const NAME_WIDTH = 'w-36 md:w-64';
const GROUP_LABEL_OFFSET = 'left-42 md:left-76';

/** Garis tegas di tepi kolom nama selagi kolom lain lewat di belakangnya. */
export const STICKY_EDGE =
    'after:absolute after:inset-y-0 after:right-0 after:w-0.5 after:bg-foreground/20';

const BOTTOM_LINE = 'shadow-[inset_0_-1px_0_var(--border)]';

/**
 * Judul layanan dan kolomnya. Tetap di atas selagi daftar tempatnya di-scroll. Judul kolom sekaligus tombol untuk
 * mengurutkan dari yang termurah; ditekan lagi kembali ke urutan nama.
 */
export function CompareHead({
    rows,
    shopCount,
    scrolled,
    endSpace,
    sortKey,
    onSort,
}: {
    rows: CompareRow[];
    shopCount: number;
    scrolled: boolean;
    endSpace: number;
    sortKey: string | null;
    onSort: (key: string) => void;
}) {
    return (
        <thead className="sticky top-0 z-20">
            <tr className="bg-muted text-left">
                <th
                    scope="col"
                    rowSpan={2}
                    className={cn(
                        'sticky left-0 z-10 bg-muted px-2 py-2 align-bottom font-medium text-muted-foreground md:px-4',
                        BOTTOM_LINE,
                        scrolled && STICKY_EDGE,
                    )}
                >
                    <span className={`block ${NAME_WIDTH}`}>
                        {shopCount} tempat
                    </span>
                </th>
                {serviceGroups(rows).map((group) => (
                    <th
                        key={group.key}
                        scope="colgroup"
                        colSpan={group.span}
                        className="border-l px-2 pt-3 pb-1 font-display font-semibold whitespace-nowrap text-foreground md:px-4"
                    >
                        <span
                            className={`sticky inline-block ${GROUP_LABEL_OFFSET}`}
                        >
                            {serviceLabel(group.service)}{' '}
                            <span className="font-sans text-xs font-normal text-muted-foreground">
                                {unitLabel(group.unit)}
                            </span>
                        </span>
                    </th>
                ))}
                {endSpace > 0 && (
                    <th aria-hidden rowSpan={2} data-end className="p-0">
                        <div style={{ width: endSpace }} />
                    </th>
                )}
            </tr>
            <tr className="bg-muted text-left">
                {rows.map((row) => {
                    const key = rowKey(row);
                    const active = sortKey === key;
                    const Icon = active ? ArrowDown : ArrowUpDown;

                    return (
                        <th
                            key={key}
                            scope="col"
                            aria-sort={active ? 'ascending' : undefined}
                            className={`min-w-28 px-1 pb-1 text-xs font-normal md:px-3 md:whitespace-nowrap ${BOTTOM_LINE}`}
                        >
                            <button
                                type="button"
                                onClick={() => onSort(key)}
                                title={
                                    active
                                        ? 'Kembali urut nama'
                                        : 'Urutkan dari termurah'
                                }
                                className={cn(
                                    'inline-flex min-h-9 items-center gap-1 rounded-md px-1 text-left transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    active
                                        ? 'font-semibold text-primary'
                                        : 'text-muted-foreground',
                                )}
                            >
                                {rowDetail(row) || 'Harga'}
                                <Icon
                                    className="size-3.5 shrink-0"
                                    aria-hidden
                                />
                            </button>
                        </th>
                    );
                })}
            </tr>
        </thead>
    );
}
