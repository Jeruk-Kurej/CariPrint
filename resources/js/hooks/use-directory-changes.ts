import { usePage } from '@inertiajs/react';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useRef } from 'react';

/** Beberapa perubahan berturut-turut, misalnya admin menyimpan banyak harga, cukup memuat ulang sekali. */
const REFRESH_DELAY_MS = 800;

let client: SupabaseClient | null = null;

function supabaseClient(url: string, publishableKey: string): SupabaseClient {
    client ??= createClient(url, publishableKey, {
        auth: { persistSession: false },
    });

    return client;
}

/**
 * Supabase Realtime: memanggil `onChange` setiap data tempat atau harga berubah di database.
 * Database hanya mengirim nama tabel yang berubah lewat channel "directory", bukan isi datanya.
 */
export function useDirectoryChanges(onChange: () => void) {
    const { supabase } = usePage().props;
    const latest = useRef(onChange);

    useEffect(() => {
        latest.current = onChange;
    });

    useEffect(() => {
        if (supabase === null) {
            return;
        }

        const realtime = supabaseClient(supabase.url, supabase.publishableKey);
        let timer: ReturnType<typeof setTimeout> | undefined;

        const channel = realtime
            .channel('directory')
            .on('broadcast', { event: 'changed' }, () => {
                clearTimeout(timer);
                timer = setTimeout(() => latest.current(), REFRESH_DELAY_MS);
            })
            .subscribe();

        return () => {
            clearTimeout(timer);
            void realtime.removeChannel(channel);
        };
    }, [supabase]);
}
