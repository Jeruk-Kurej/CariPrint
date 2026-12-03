import { useHttp } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import type { FileCheckResult } from '@/lib/file-check';
import { fileCheck } from '@/routes/agent';

type Payload = { shares: number[]; chosen: number[] | null };

/** Jeda sebelum hemat dihitung ulang, supaya beberapa ketukan berturut-turut cukup satu permintaan. */
const RECHECK_DELAY_MS = 400;

/**
 * Cek warna sebuah PDF di server. Yang dikirim cuma persentase warna tiap halaman, bukan filenya.
 * Server menilai halaman mana yang perlu warna dan berapa hemat dari pilihan pengguna.
 */
export function useColorCheck() {
    const shares = useRef<number[]>([]);
    const latestRecheck = useRef(0);
    const recheckTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const { transform, post } = useHttp<Payload, FileCheckResult>({
        shares: [],
        chosen: null,
    });

    useEffect(() => () => clearTimeout(recheckTimer.current), []);

    function send(chosen: number[] | null): Promise<FileCheckResult> {
        transform(() => ({ shares: shares.current, chosen }));

        return post(fileCheck().url);
    }

    /** Cek pertama sebuah file: penilaian tiap halaman dan halaman yang disarankan berwarna. */
    function start(pageShares: number[]): Promise<FileCheckResult> {
        shares.current = pageShares;

        return send(null);
    }

    /** Menghitung ulang hemat untuk pilihan baru sesudah jeda singkat. Hanya hasil permintaan terakhir yang diteruskan. */
    function recheck(
        chosen: number[],
        onResult: (result: FileCheckResult) => void,
    ) {
        const request = ++latestRecheck.current;

        clearTimeout(recheckTimer.current);
        recheckTimer.current = setTimeout(() => {
            send(chosen)
                .then((result) => {
                    if (request === latestRecheck.current) {
                        onResult(result);
                    }
                })
                .catch(() => undefined);
        }, RECHECK_DELAY_MS);
    }

    /** Membatalkan hitung ulang yang belum selesai, misalnya saat file diganti atau dihapus. */
    function cancel() {
        latestRecheck.current++;
        clearTimeout(recheckTimer.current);
    }

    return { start, recheck, cancel };
}
