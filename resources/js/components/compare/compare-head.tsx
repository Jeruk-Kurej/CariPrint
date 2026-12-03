import { rowDetail, rowKey, serviceGroups } from '@/lib/compare';
import type { CompareRow } from '@/lib/compare';
import { serviceLabel, unitLabel } from '@/lib/labels';
import { cn } from '@/lib/utils';

/** Lebar kolom nama dan posisi menempel judul layanan harus diubah berpasangan. */
export const NAME_WIDTH = 'w-24 md:w-56';
const GROUP_LABEL_OFFSET = 'left-30 md:left-68';

/** Garis tegas di tepi kolom nama selagi kolom lain lewat di belakangnya. */
export const STICKY_EDGE =
    'after:absolute after:inset-y-0 after:right-0 after:w-0.5 after:bg-foreground/20';

const BOTTOM_LINE = 'shadow-[inset_0_-1px_0_var(--border)]';

/** Judul layanan dan kolomnya. Tetap di atas selagi daftar tempatnya di-scroll. */
export function CompareHead({
    rows,
    shopCount,
    scrolled,
    endSpace,
}: {
    rows: CompareRow[];
    shopCount: number;
    scrolled: boolean;
    endSpace: number;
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
                {rows.map((row) => (
                    <th
                        key={rowKey(row)}
                        scope="col"
                        className={`min-w-24 px-2 pb-2 text-xs font-normal text-muted-foreground md:px-4 md:whitespace-nowrap ${BOTTOM_LINE}`}
                    >
                        {rowDetail(row)}
                    </th>
                ))}
            </tr>
        </thead>
    );
}
