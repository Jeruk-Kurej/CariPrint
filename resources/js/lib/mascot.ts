export type MascotPose =
    | 'santai'
    | 'capek'
    | 'nahan'
    | 'gepeng'
    | 'jalan-a'
    | 'jalan-b'
    | 'lambai'
    | 'duduk'
    | 'bawa';

/** Gambar tiap pose dengan ukuran aslinya, dalam satuan yang sama. Kaki selalu menyentuh tepi bawah gambar. */
export const mascotArt: Record<
    MascotPose,
    { src: string; width: number; height: number }
> = {
    santai: { src: '/mascot/santai.svg', width: 516, height: 494 },
    capek: { src: '/mascot/capek.svg', width: 516, height: 494 },
    nahan: { src: '/mascot/nahan.svg', width: 575, height: 416 },
    gepeng: { src: '/mascot/gepeng.svg', width: 796, height: 217 },
    'jalan-a': { src: '/mascot/jalan-a.svg', width: 520, height: 498 },
    'jalan-b': { src: '/mascot/jalan-b.svg', width: 520, height: 498 },
    lambai: { src: '/mascot/lambai.svg', width: 516, height: 494 },
    duduk: { src: '/mascot/duduk.svg', width: 470, height: 466 },
    bawa: { src: '/mascot/bawa.svg', width: 520, height: 532 },
};

const SCALE = 0.42;
const SANTAI_HEIGHT = mascotArt.santai.height * SCALE;
const GEPENG_BELOW = 105;
const FADE_BELOW = 60;
const HIDDEN_BELOW = 24;
const TOP_GAP = 24;

export type MascotFrame = {
    pose: MascotPose | null;
    width: number;
    height: number;
    offset: number;
    opacity: number;
};

/**
 * Bentuk maskot untuk ruang kosong setinggi `space` piksel di bawah peta.
 * Kalau ruangnya cukup, maskot berdiri santai. Kalau kurang, ia tertekan sampai setinggi ruangnya:
 * mula-mula menahan, lalu gepeng, lalu menghilang. Tanpa `squeeze`, maskot langsung hilang saat ruangnya kurang.
 */
export function mascotFrame(
    space: number,
    maxWidth: number,
    squeeze = true,
): MascotFrame {
    if (space >= SANTAI_HEIGHT) {
        return {
            pose: 'santai',
            width: Math.min(mascotArt.santai.width * SCALE, maxWidth),
            height: SANTAI_HEIGHT,
            offset: Math.min(space - SANTAI_HEIGHT, TOP_GAP),
            opacity: 1,
        };
    }

    if (!squeeze || space < HIDDEN_BELOW) {
        return { pose: null, width: 0, height: 0, offset: 0, opacity: 0 };
    }

    const pose = space >= GEPENG_BELOW ? 'nahan' : 'gepeng';
    const spread = 1 + (1 - space / SANTAI_HEIGHT) * 0.25;

    return {
        pose,
        width: Math.min(mascotArt[pose].width * SCALE * spread, maxWidth),
        height: space,
        offset: 0,
        opacity: Math.min(
            (space - HIDDEN_BELOW) / (FADE_BELOW - HIDDEN_BELOW),
            1,
        ),
    };
}
