import type { PrintSpec } from '@/components/agent/spec-slip';

export type HistoryEntry = {
    id: string;
    request: string;
    spec: PrintSpec;
    savedAt: number;
};

const HISTORY_KEY = 'cariprint:riwayat-asisten';
const ACTIVE_KEY = 'cariprint:riwayat-aktif';
export const HISTORY_LIMIT = 10;

function isEntry(value: unknown): value is HistoryEntry {
    const entry = value as Partial<HistoryEntry> | null;

    return (
        typeof entry?.id === 'string' &&
        typeof entry.request === 'string' &&
        typeof entry.savedAt === 'number' &&
        typeof entry.spec?.paperSize === 'string'
    );
}

/**
 * Riwayat asisten disimpan di browser pengguna saja, tidak di server. Kalau penyimpanan browser tidak bisa dipakai
 * (mode privat, penuh), riwayat dianggap kosong dan halaman tetap jalan.
 */
export function readHistory(): HistoryEntry[] {
    try {
        const parsed: unknown = JSON.parse(
            localStorage.getItem(HISTORY_KEY) ?? '[]',
        );

        return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
    } catch {
        return [];
    }
}

export function writeHistory(entries: HistoryEntry[]): void {
    try {
        localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(entries.slice(0, HISTORY_LIMIT)),
        );
    } catch {
        // Penyimpanan browser penuh atau dimatikan: riwayat tidak tersimpan.
    }
}

/** Entri yang sedang dibuka di tab ini. Disimpan per tab, jadi hanya kembali saat halaman di-refresh. */
export function readActiveId(): string | null {
    try {
        return sessionStorage.getItem(ACTIVE_KEY);
    } catch {
        return null;
    }
}

export function writeActiveId(id: string | null): void {
    try {
        if (id === null) {
            sessionStorage.removeItem(ACTIVE_KEY);
        } else {
            sessionStorage.setItem(ACTIVE_KEY, id);
        }
    } catch {
        // Tanpa sessionStorage, hasil terakhir tidak dibuka lagi otomatis.
    }
}
