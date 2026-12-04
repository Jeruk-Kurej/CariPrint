import { useEffect, useRef, useState } from 'react';
import type { PrintSpec } from '@/components/agent/spec-slip';
import {
    readActiveId,
    readHistory,
    writeActiveId,
    writeHistory,
} from '@/lib/agent-history';
import type { HistoryEntry } from '@/lib/agent-history';

export type AgentHistory = {
    entries: HistoryEntry[];
    activeId: string | null;
    /** Dipanggil saat permintaan baru dikirim: spesifikasi berikutnya disimpan sebagai entri baru. */
    expectNew: (request: string) => void;
    /** Permintaan gagal, jadi tidak ada entri baru. */
    cancelNew: () => void;
    open: (entry: HistoryEntry) => void;
    remove: (id: string) => void;
    clear: () => void;
};

/**
 * Riwayat asisten cetak di browser. Setiap hasil baru disimpan, ubahan di slip memperbarui entri yang sedang dibuka,
 * dan saat halaman di-refresh entri itu dibuka lagi lewat `resume` (dihitung ulang tanpa AI).
 */
export function useAgentHistory({
    spec,
    ready,
    resume,
}: {
    spec: PrintSpec | undefined;
    /** false selama lokasi masih dicari, supaya jarak ikut terhitung saat entri dibuka lagi. */
    ready: boolean;
    resume: (entry: HistoryEntry) => void;
}): AgentHistory {
    const [entries, setEntries] = useState<HistoryEntry[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const pendingRequest = useRef<string | null>(null);
    const resumed = useRef(false);

    function save(next: HistoryEntry[]) {
        setEntries(next);
        writeHistory(next);
    }

    function activate(id: string | null) {
        setActiveId(id);
        writeActiveId(id);
    }

    useEffect(() => setEntries(readHistory()), []);

    useEffect(() => {
        if (!ready || resumed.current) {
            return;
        }

        resumed.current = true;
        const id = readActiveId();
        const entry = readHistory().find((item) => item.id === id);

        if (spec === undefined && entry) {
            setActiveId(entry.id);
            resume(entry);
        }
    }, [ready, spec, resume]);

    useEffect(() => {
        if (spec === undefined) {
            return;
        }

        const stored = readHistory();
        const request = pendingRequest.current;

        if (request !== null) {
            pendingRequest.current = null;
            const entry = {
                id: Date.now().toString(36),
                request,
                spec,
                savedAt: Date.now(),
            };
            activate(entry.id);
            save([entry, ...stored]);

            return;
        }

        const id = readActiveId();
        const current = stored.find((item) => item.id === id);

        if (current) {
            save([
                { ...current, spec, savedAt: Date.now() },
                ...stored.filter((item) => item !== current),
            ]);
        }
    }, [spec]);

    return {
        entries,
        activeId,
        expectNew: (request) => {
            pendingRequest.current = request;
        },
        cancelNew: () => {
            pendingRequest.current = null;
        },
        open: (entry) => {
            activate(entry.id);
            resume(entry);
        },
        remove: (id) => {
            save(entries.filter((item) => item.id !== id));

            if (id === activeId) {
                activate(null);
            }
        },
        clear: () => {
            save([]);
            activate(null);
        },
    };
}
