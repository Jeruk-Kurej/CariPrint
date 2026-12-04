import { router } from '@inertiajs/react';
import type { PrintSpec } from '@/components/agent/spec-slip';
import { recalculate } from '@/routes/agent';

type Coordinates = { latitude: number; longitude: number } | null;

/**
 * Menghitung ulang estimasi untuk spesifikasi yang sudah ada dari daftar harga, tanpa AI, jadi tidak memakai kuota.
 * Koordinat dikirim sekali untuk menghitung jarak dan tidak disimpan. Alamat halaman tetap /agent, jadi aman di-refresh.
 */
export function recalculateSpec(
    spec: PrintSpec,
    coordinates: Coordinates,
    events: { onStart?: () => void; onFinish?: () => void } = {},
): void {
    router.post(
        recalculate().url,
        {
            paper_size: spec.paperSize,
            copies: spec.copies,
            binding: spec.binding,
            bw_pages: spec.bwPages,
            color_pages: spec.colorPages,
            bw_runs: spec.bwRuns,
            color_runs: spec.colorRuns,
            assumed: spec.assumed,
            latitude: coordinates?.latitude ?? null,
            longitude: coordinates?.longitude ?? null,
        },
        {
            preserveScroll: true,
            preserveState: true,
            preserveUrl: true,
            only: ['spec', 'estimates', 'shopsWithoutPrices'],
            onStart: () => events.onStart?.(),
            onFinish: () => events.onFinish?.(),
        },
    );
}
