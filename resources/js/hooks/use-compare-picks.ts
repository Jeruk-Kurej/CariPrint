import { usePage } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';

export type PickedShop = { slug: string; name: string };

const STORAGE_KEY = 'cariprint:bandingkan';
const listeners = new Set<() => void>();
const nothingPicked: PickedShop[] = [];
let cached: { raw: string | null; picks: PickedShop[] } = {
    raw: null,
    picks: nothingPicked,
};

function isPick(value: unknown): value is PickedShop {
    return (
        typeof value === 'object' &&
        value !== null &&
        typeof (value as PickedShop).slug === 'string' &&
        typeof (value as PickedShop).name === 'string'
    );
}

function readPicks(): PickedShop[] {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (raw !== cached.raw) {
        let parsed: unknown = [];

        try {
            parsed = JSON.parse(raw ?? '[]');
        } catch {
            parsed = [];
        }

        cached = {
            raw,
            picks: Array.isArray(parsed) ? parsed.filter(isPick) : [],
        };
    }

    return cached.picks;
}

function writePicks(picks: PickedShop[]): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(picks));
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    window.addEventListener('storage', listener);

    return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
    };
}

/**
 * Tempat yang dipilih untuk dibandingkan. Disimpan di browser saja (tidak di server) supaya pilihan tetap ada
 * saat pindah halaman, dan semua tombol serta baki perbandingan selalu sama isinya.
 */
export function useComparePicks() {
    const limit = usePage().props.compareLimit;
    const picks = useSyncExternalStore(
        subscribe,
        readPicks,
        () => nothingPicked,
    );

    const isPicked = (slug: string) => picks.some((pick) => pick.slug === slug);

    return {
        picks,
        limit,
        isFull: picks.length >= limit,
        isPicked,
        toggle: (shop: PickedShop) => {
            const current = readPicks();

            if (current.some((pick) => pick.slug === shop.slug)) {
                writePicks(current.filter((pick) => pick.slug !== shop.slug));
            } else if (current.length < limit) {
                writePicks([...current, shop]);
            }
        },
        remove: (slug: string) => {
            writePicks(readPicks().filter((pick) => pick.slug !== slug));
        },
        clear: () => {
            writePicks([]);
        },
        /** Dipakai halaman perbandingan supaya pilihan di browser sama dengan isi link yang sedang dibuka. */
        replaceAll: (shops: PickedShop[]) => {
            writePicks(shops.slice(0, limit));
        },
    };
}
