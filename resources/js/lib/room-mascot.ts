import type { MascotPose } from '@/lib/mascot';

/** Titik kaki maskot di ruang print, dalam koordinat adegan 1200 x 380. */
type Point = { x: number; y: number };

export type RoomFrame = {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    /** Derajat, berputar di titik kaki. */
    rotate: number;
    pose: MascotPose;
    /** Pose yang sedang dimunculkan pelan-pelan di atas `pose`, dengan kekuatan `blend` 0 sampai 1. */
    blendPose: MascotPose | null;
    blend: number;
    facingLeft: boolean;
};

type Moment = { phase: Phase; along: number };

type Phase = {
    duration: number;
    frame: (
        along: number,
    ) => Partial<RoomFrame> & Pick<RoomFrame, 'x' | 'y' | 'pose'>;
};

const FLOOR = 372;
/** Kaki saat duduk masuk sedikit ke tumpukan rim. */
const SEAT: Point = { x: 1035, y: 297 };
const TOWER_TOP: Point = { x: 1035, y: 266 };
const LANDING: Point = { x: 890, y: FLOOR };
const TIDY_SPOT: Point = { x: 430, y: FLOOR };
const STRIDES = 14;
const BOB = 4;
const WADDLE = 4;
const CROUCH = 0.88;
const STRETCH = 1.08;

// --- Easing ---

const lerp = (from: number, to: number, along: number) =>
    from + (to - from) * along;
const easeInOut = (along: number) => along * along * (3 - 2 * along);
const easeOut = (along: number) => 1 - (1 - along) * (1 - along);
/** Naik ke 1 di tengah lalu kembali ke 0, mulus di kedua ujung. */
const bump = (along: number) => Math.sin(Math.PI * along) ** 2;

// --- Phases ---

function squash(scaleY: number) {
    return { scaleY, scaleX: 2 - scaleY };
}

function crossfade(
    from: Point,
    to: Point,
    pose: MascotPose,
    blendPose: MascotPose,
): Phase['frame'] {
    return (along) => {
        const eased = easeInOut(along);

        return {
            x: lerp(from.x, to.x, eased),
            y: lerp(from.y, to.y, eased),
            pose,
            blendPose,
            blend: eased,
        };
    };
}

function crouch(at: Point, pose: MascotPose, facingLeft: boolean) {
    return (along: number) => ({
        ...at,
        pose,
        facingLeft,
        ...squash(lerp(1, CROUCH, easeOut(along))),
    });
}

/** Lompatan dari jongkok: badan memanjang saat naik, kembali normal saat mendarat. */
function hop(from: Point, to: Point, height: number, pose: MascotPose) {
    return (along: number) => {
        const stretch =
            along < 0.25
                ? lerp(CROUCH, STRETCH, easeOut(along / 0.25))
                : lerp(STRETCH, 1, easeInOut((along - 0.25) / 0.75));

        return {
            x: lerp(from.x, to.x, along),
            y: lerp(from.y, to.y, along) - height * 4 * along * (1 - along),
            pose,
            facingLeft: to.x < from.x,
            ...squash(stretch),
        };
    };
}

function land(at: Point, pose: MascotPose, facingLeft: boolean) {
    return (along: number) => ({
        ...at,
        pose,
        facingLeft,
        ...squash(1 - (1 - CROUCH) * bump(along)),
    });
}

/** Berjalan dengan awal dan akhir yang pelan. Langkah dihitung dari jarak, jadi kaki tidak tergelincir. */
function walk(from: Point, to: Point, carrying: boolean) {
    return (along: number) => {
        const travelled = easeInOut(along) * STRIDES;
        const swing = Math.sin(Math.PI * travelled);

        return {
            x: lerp(from.x, to.x, travelled / STRIDES),
            y: from.y - BOB * Math.abs(swing),
            pose: carrying
                ? ('bawa' as const)
                : Math.floor(travelled) % 2 === 0
                  ? ('jalan-a' as const)
                  : ('jalan-b' as const),
            rotate: carrying ? WADDLE * swing : 0,
            facingLeft: to.x < from.x,
        };
    };
}

const phases: Phase[] = [
    { duration: 0.5, frame: crossfade(SEAT, TOWER_TOP, 'duduk', 'santai') },
    { duration: 0.3, frame: crouch(TOWER_TOP, 'santai', true) },
    { duration: 0.65, frame: hop(TOWER_TOP, LANDING, 50, 'lambai') },
    { duration: 0.3, frame: land(LANDING, 'santai', true) },
    { duration: 3.6, frame: walk(LANDING, TIDY_SPOT, false) },
    { duration: 0.35, frame: crouch(TIDY_SPOT, 'santai', true) },
    {
        duration: 0.45,
        frame: (along) => ({
            ...TIDY_SPOT,
            pose: 'bawa',
            ...squash(lerp(CROUCH, 1, easeOut(along)) + 0.04 * bump(along)),
        }),
    },
    { duration: 3.6, frame: walk(TIDY_SPOT, LANDING, true) },
    { duration: 0.3, frame: crouch(LANDING, 'bawa', false) },
    { duration: 0.7, frame: hop(LANDING, TOWER_TOP, 70, 'bawa') },
    { duration: 0.3, frame: land(TOWER_TOP, 'bawa', false) },
    { duration: 0.55, frame: crossfade(TOWER_TOP, SEAT, 'bawa', 'duduk') },
    {
        duration: 4,
        frame: (along) => ({
            ...SEAT,
            pose: 'duduk',
            ...squash(1 + 0.025 * Math.sin(Math.PI * 4 * along)),
        }),
    },
];

export const ROOM_CYCLE_SECONDS = phases.reduce(
    (sum, phase) => sum + phase.duration,
    0,
);

/** Detik pertama yang ditampilkan: di tengah fase duduk, supaya maskot mulai dengan santai. */
export const ROOM_START_SECONDS = ROOM_CYCLE_SECONDS - 2;

function momentAt(seconds: number): Moment {
    let elapsed =
        ((seconds % ROOM_CYCLE_SECONDS) + ROOM_CYCLE_SECONDS) %
        ROOM_CYCLE_SECONDS;

    for (const phase of phases) {
        if (elapsed < phase.duration) {
            return { phase, along: elapsed / phase.duration };
        }

        elapsed -= phase.duration;
    }

    return { phase: phases[phases.length - 1], along: 1 };
}

/**
 * Posisi, pose, dan bentuk maskot ruang print pada detik ke-`seconds`, berulang terus: berdiri dari duduk, melompat
 * turun, berjalan ke tumpukan kertas, mengangkat selembar, membawanya kembali, melompat naik, lalu duduk dan bernapas.
 * Akhir putaran sama persis dengan awalnya, jadi pengulangannya tidak terlihat.
 */
export function roomFrame(seconds: number): RoomFrame {
    const { phase, along } = momentAt(seconds);

    return {
        scaleX: 1,
        scaleY: 1,
        rotate: 0,
        blendPose: null,
        blend: 0,
        facingLeft: false,
        ...phase.frame(along),
    };
}
