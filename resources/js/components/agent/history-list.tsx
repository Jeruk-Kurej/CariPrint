import { History, X } from 'lucide-react';
import { Tag } from '@/components/tag';
import type { HistoryEntry } from '@/lib/agent-history';
import { formatNumber } from '@/lib/format';
import { serviceLabel } from '@/lib/labels';

const savedAtFormat = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
});

function specSummary({ spec }: HistoryEntry): string {
    return [
        spec.paperSize.toUpperCase(),
        `${formatNumber(spec.bwPages + spec.colorPages)} hlm`,
        `${spec.copies} rangkap`,
        spec.binding && serviceLabel(spec.binding),
    ]
        .filter(Boolean)
        .join(' · ');
}

type Props = {
    entries: HistoryEntry[];
    activeId: string | null;
    disabled: boolean;
    onOpen: (entry: HistoryEntry) => void;
    onRemove: (id: string) => void;
    onClear: () => void;
};

/** Permintaan yang pernah dihitung di browser ini. Dibuka lagi dengan harga terbaru, tanpa memakai kuota AI. */
export function HistoryList({
    entries,
    activeId,
    disabled,
    onOpen,
    onRemove,
    onClear,
}: Props) {
    return (
        <section className="flex max-w-2xl flex-col gap-3">
            <div className="flex items-end justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold">
                        <History className="size-5 text-primary" aria-hidden />
                        Riwayat
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Tersimpan di browser ini saja. Dibuka lagi dengan harga
                        terbaru, tanpa memakai kuota.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClear}
                    className="min-h-11 shrink-0 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                    Hapus semua
                </button>
            </div>
            <ul className="divide-y overflow-hidden paper-card">
                {entries.map((entry) => (
                    <li key={entry.id} className="flex items-center gap-2 pr-2">
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onOpen(entry)}
                            className="flex min-h-14 min-w-0 flex-1 flex-col items-start gap-0.5 px-4 py-2.5 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
                        >
                            <span className="line-clamp-1 font-semibold">
                                {entry.request}
                            </span>
                            <span className="text-xs text-muted-foreground tabular-nums">
                                {specSummary(entry)} ·{' '}
                                {savedAtFormat.format(entry.savedAt)}
                            </span>
                        </button>
                        {entry.id === activeId && (
                            <Tag size="sm">Sedang dibuka</Tag>
                        )}
                        <button
                            type="button"
                            onClick={() => onRemove(entry.id)}
                            aria-label={`Hapus "${entry.request}" dari riwayat`}
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <X className="size-4" aria-hidden />
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
