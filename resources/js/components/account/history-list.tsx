import { Link, router } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EmptyState } from '@/components/directory/empty-state';
import { SectionHeading } from '@/components/page-header';
import { readHistory, writeActiveId, writeHistory } from '@/lib/agent-history';
import type { HistoryEntry } from '@/lib/agent-history';
import { formatNumber } from '@/lib/format';
import { serviceLabel } from '@/lib/labels';
import { index as agent } from '@/routes/agent';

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

/**
 * Riwayat asisten cetak milik akun ini di browser ini. Membuka entri pindah ke asisten cetak dan menghitungnya lagi
 * dengan harga terbaru, tanpa memakai kuota AI.
 */
export function HistoryList({ owner }: { owner: string }) {
    const [entries, setEntries] = useState<HistoryEntry[]>([]);

    useEffect(() => setEntries(readHistory(owner)), [owner]);

    function save(next: HistoryEntry[]) {
        setEntries(next);
        writeHistory(owner, next);
    }

    function open(entry: HistoryEntry) {
        writeActiveId(entry.id);
        router.visit(agent().url);
    }

    return (
        <section
            aria-labelledby="riwayat-asisten"
            className="flex max-w-3xl flex-col gap-4"
        >
            <div className="flex items-end justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <SectionHeading id="riwayat-asisten">
                        Riwayat asisten cetak
                    </SectionHeading>
                    <p className="text-sm text-muted-foreground">
                        Tersimpan di browser ini saja. Dibuka lagi dengan harga
                        terbaru, tanpa memakai kuota.
                    </p>
                </div>
                {entries.length > 0 && (
                    <button
                        type="button"
                        onClick={() => save([])}
                        className="min-h-11 shrink-0 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                        Hapus semua
                    </button>
                )}
            </div>
            {entries.length === 0 ? (
                <EmptyState
                    title="Belum ada riwayat"
                    hint="Hasil dari asisten cetak di browser ini akan muncul di sini."
                >
                    <Link
                        href={agent().url}
                        className="mt-2 text-sm font-semibold text-primary hover:underline"
                    >
                        Buka asisten cetak
                    </Link>
                </EmptyState>
            ) : (
                <ul className="divide-y overflow-hidden paper-card">
                    {entries.map((entry) => (
                        <li
                            key={entry.id}
                            className="flex items-center gap-2 pr-2"
                        >
                            <button
                                type="button"
                                onClick={() => open(entry)}
                                className="flex min-h-14 min-w-0 flex-1 flex-col items-start gap-0.5 px-4 py-2.5 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <span className="line-clamp-1 font-semibold">
                                    {entry.request}
                                </span>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {specSummary(entry)} ·{' '}
                                    {savedAtFormat.format(entry.savedAt)}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    save(
                                        entries.filter(
                                            (item) => item.id !== entry.id,
                                        ),
                                    )
                                }
                                aria-label={`Hapus "${entry.request}" dari riwayat`}
                                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <X className="size-4" aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
