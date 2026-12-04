import { useEffect, useRef } from 'react';
import type { PrintSpec } from '@/components/agent/spec-slip';
import {
    readActiveId,
    readHistory,
    writeActiveId,
    writeHistory,
} from '@/lib/agent-history';
import type { HistoryEntry } from '@/lib/agent-history';

export type AgentHistory = {
    /** Dipanggil saat permintaan baru dikirim: spesifikasi berikutnya disimpan sebagai entri baru. */
    expectNew: (request: string) => void;
    /** Permintaan gagal, jadi tidak ada entri baru. */
    cancelNew: () => void;
};

/**
 * Riwayat asisten cetak di browser. Setiap hasil baru disimpan, ubahan di slip memperbarui entri yang sedang dibuka,
 * dan entri yang sedang dibuka (setelah refresh, atau dipilih dari halaman akun) dibuka lagi lewat `resume`, dihitung
 * ulang tanpa AI.
 */
export function useAgentHistory({
    owner,
    spec,
    ready,
    resume,
}: {
    owner: string;
    spec: PrintSpec | undefined;
    /** false selama lokasi masih dicari, supaya jarak ikut terhitung saat entri dibuka lagi. */
    ready: boolean;
    resume: (entry: HistoryEntry) => void;
}): AgentHistory {
    const pendingRequest = useRef<string | null>(null);
    const resumed = useRef(false);

    useEffect(() => {
        if (!ready || resumed.current) {
            return;
        }

        resumed.current = true;
        const id = readActiveId();
        const entry = readHistory(owner).find((item) => item.id === id);

        if (spec === undefined && entry) {
            resume(entry);
        }
    }, [ready, spec, resume, owner]);

    useEffect(() => {
        if (spec === undefined) {
            return;
        }

        const stored = readHistory(owner);
        const request = pendingRequest.current;

        if (request !== null) {
            pendingRequest.current = null;
            const entry = {
                id: Date.now().toString(36),
                request,
                spec,
                savedAt: Date.now(),
            };
            writeActiveId(entry.id);
            writeHistory(owner, [entry, ...stored]);

            return;
        }

        const id = readActiveId();
        const current = stored.find((item) => item.id === id);

        if (current) {
            writeHistory(owner, [
                { ...current, spec, savedAt: Date.now() },
                ...stored.filter((item) => item !== current),
            ]);
        }
    }, [spec]);

    return {
        expectNew: (request) => {
            pendingRequest.current = request;
        },
        cancelNew: () => {
            pendingRequest.current = null;
        },
    };
}
