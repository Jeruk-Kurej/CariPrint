import { priceNotes } from '@/lib/compare';
import type { CompareRow } from '@/lib/compare';

/** Catatan harga disembunyikan sampai diminta, supaya tabelnya tetap jadi pusat perhatian. */
export function PriceNotes({
    rows,
    shops,
    shopIndices,
}: {
    rows: CompareRow[];
    shops: { id: number; name: string }[];
    shopIndices: number[];
}) {
    const groups = priceNotes(rows, shops, shopIndices);

    if (groups.length === 0) {
        return null;
    }

    return (
        <details className="text-sm text-muted-foreground">
            <summary className="min-h-11 cursor-pointer py-3 font-medium text-foreground">
                * Catatan harga ({groups.length} tempat)
            </summary>
            <dl className="grid gap-3 sm:grid-cols-2">
                {groups.map((group) => (
                    <div key={group.id}>
                        <dt className="line-clamp-1 font-semibold text-foreground">
                            {group.name}
                        </dt>
                        {group.notes.map((note) => (
                            <dd key={note.key}>{note.text}</dd>
                        ))}
                    </div>
                ))}
            </dl>
        </details>
    );
}
