import {
    motion,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { PrintCorner } from '@/components/scenes/print-corner';
import { StairwellDecor } from '@/components/scenes/stairwell-decor';
import { useElementSize } from '@/hooks/use-element-size';
import { mascotArt } from '@/lib/mascot';
import type { MascotPose } from '@/lib/mascot';
import {
    CORNER_MAX_WIDTH,
    SLAB,
    jumpStartProgress,
    pathCost,
    stairLayout,
    stairSpot,
} from '@/lib/mascot-stairs';
import type { Flight, StairLayout } from '@/lib/mascot-stairs';
import { cn } from '@/lib/utils';

const MASCOT_WIDTH = 92;
/** Kecepatan jalan paling pelan, dalam langkah per detik. Lompatan bernilai beberapa langkah, jadi ikut tetap. */
const MASCOT_STEPS_PER_SECOND = 6;
/** Seberapa cepat maskot menyusul posisi scroll: tiap detik ia menutup sekian kali jaraknya. Makin jauh, makin cepat. */
const CATCH_UP_GAIN = 7;
/** Tertinggal sejauh ini (dalam langkah) berarti pengunjung menggulir kencang, maskot harus berlari dan akan kehabisan napas. */
const SPRINT_GAP_STEPS = 5;
/** Lama maskot mengatur napas setelah berlari, dalam milidetik. */
const PANT_MS = 1700;

/** Satu putaran tangga: anak tangga di atas dan papan miring sejajar di bawahnya, ujungnya masuk ke bordes. */
function StairFlight({
    flight,
    layout,
    tone,
}: {
    flight: Flight;
    layout: StairLayout;
    tone: string;
}) {
    const { run, rise } = layout;
    const xs = Math.min(...flight.treads.map((tread) => tread.x));
    const xe = xs + flight.treads.length * run;
    const mirror = (x: number) => (flight.toRight ? x : xs + xe - x);
    const bottom = flight.top + (flight.treads.length + 1) * rise;
    const points = [
        [xs, flight.top],
        ...flight.treads.flatMap((tread, step) => [
            [xs + step * run, tread.y],
            [xs + (step + 1) * run, tread.y],
        ]),
        [xe, bottom],
        [xe, bottom + SLAB],
        [xs, flight.top + rise + SLAB],
    ];

    return (
        <path
            d={`M${points.map(([x, y]) => `${mirror(x)} ${y}`).join('L')}Z`}
            strokeWidth={3}
            strokeLinejoin="round"
            className={cn('stroke-foreground', tone)}
        />
    );
}

/** Tanda capek ala komik: tetes keringat di dahi dan awan napas yang keluar dari mulut. */
function PantingMarks() {
    return (
        <>
            <motion.svg
                viewBox="0 0 10 14"
                className="absolute top-[10%] left-[14%] w-2.5 fill-note-sky stroke-foreground"
                strokeWidth={1.2}
                animate={{ y: [0, 7], opacity: [1, 0] }}
                transition={{ duration: 1, repeat: Infinity, ease: 'easeIn' }}
            >
                <path d="M5 1 C5 1 1 6.5 1 9 a4 4 0 0 0 8 0 C9 6.5 5 1 5 1Z" />
            </motion.svg>
            {[0, 0.45].map((delay) => (
                <motion.span
                    key={delay}
                    className="absolute top-[24%] left-[70%] size-3.5 rounded-full border-2 border-foreground bg-card"
                    animate={{
                        x: [0, 16],
                        y: [0, -12],
                        scale: [0.4, 1.3],
                        opacity: [0, 1, 0],
                    }}
                    transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay,
                        ease: 'easeOut',
                    }}
                />
            ))}
        </>
    );
}

function restingPose(layout: StairLayout, progress: number): MascotPose {
    const spot = stairSpot(layout, progress);

    if (spot.atFloor) {
        return 'bawa';
    }

    if (spot.jumping) {
        return 'lambai';
    }

    return progress < 0.02 ? 'lambai' : 'santai';
}

/**
 * Kolom kanan asisten cetak: tangga zig-zag yang dituruni maskot mengikuti scroll, sampai ke pojok printer di
 * bawah. Saat digeser maskot berjalan, saat diam ia bersantai, di atas melambai, dari bordes terakhir ia melompat ke lantai,
 * dan di bawah memegang hasil cetak.
 * Hanya hiasan dan hanya tampil di layar lebar.
 */
export function StairsScene({ className }: { className?: string }) {
    const column = useRef<HTMLDivElement>(null);
    const { width, height } = useElementSize(column);
    const layout = stairLayout(width, height);
    const reduceMotion = useReducedMotion() ?? false;
    const { scrollY } = useScroll();
    const left = useMotionValue(0);
    const bottom = useMotionValue(0);
    const [pose, setPose] = useState<MascotPose>('lambai');
    const [facingRight, setFacingRight] = useState(true);
    const [panting, setPanting] = useState(false);
    const breath = useMotionValue(1);
    // Posisi maskot (`current`) mengikuti posisi scroll (`target`): makin jauh tertinggal makin cepat ia berlari.
    // Kalau pengunjung menggulir kencang sampai maskot harus berlari (`sprinted`), setelah sampai ia kehabisan napas
    // (`pantUntil`) sebelum kembali siap. `jumpDirection` mengingat arah saat masuk ke lompatan supaya lompatan
    // tidak berhenti di tengah udara.
    const mover = useRef({
        current: 0,
        target: 0,
        jumpDirection: 1,
        direction: 1,
        frame: 0,
        last: 0,
        sprinted: false,
        pantUntil: 0,
    });
    const layoutRef = useRef(layout);
    const heightRef = useRef(height);
    layoutRef.current = layout;
    heightRef.current = height;

    function place(value: number) {
        const spot = stairSpot(layoutRef.current, value);
        left.set(spot.x - MASCOT_WIDTH / 2);
        bottom.set(heightRef.current - spot.y);
        // Naik tangga ia menghadap ke depan juga, jadi arahnya berbalik dari arah tangganya yang menurun.
        setFacingRight(
            mover.current.direction > 0 ? spot.toRight : !spot.toRight,
        );

        return spot;
    }

    /** Titik yang dituju maskot. Begitu pengunjung menggulir sampai lantai, maskot melompat sampai ke lantai. */
    function goal(): number {
        const { current, target, jumpDirection } = mover.current;
        const jumpStart = jumpStartProgress(layoutRef.current);

        if (jumpStart >= 1) {
            return target;
        }

        if (current > jumpStart && current < 1) {
            return jumpDirection > 0 ? 1 : jumpStart;
        }

        return target > jumpStart ? 1 : target;
    }

    function advance(now: number) {
        const state = mover.current;
        const total = pathCost(layoutRef.current);
        const destination = goal();
        const elapsed = Math.min((now - state.last) / 1000, 0.05);
        const gap = destination - state.current;
        const gapSteps = Math.abs(gap) * total;
        const reach =
            total === 0
                ? 1
                : Math.max(
                      (MASCOT_STEPS_PER_SECOND * elapsed) / total,
                      Math.abs(gap) * CATCH_UP_GAIN * elapsed,
                  );

        state.last = now;
        state.direction = Math.sign(gap) || state.direction;

        if (gapSteps > SPRINT_GAP_STEPS) {
            state.sprinted = true;
        }

        if (
            state.current >= 1 ||
            state.current <= jumpStartProgress(layoutRef.current)
        ) {
            state.jumpDirection = Math.sign(gap) || state.jumpDirection;
        }

        state.current =
            Math.abs(gap) <= reach
                ? destination
                : state.current + Math.sign(gap) * reach;

        const spot = place(state.current);
        const arrived = state.current === goal();

        if (arrived && state.sprinted && !spot.jumping) {
            state.sprinted = false;
            state.pantUntil = now + PANT_MS;
        }

        if (!arrived) {
            state.pantUntil = 0;
        }

        const panting = arrived && now < state.pantUntil;

        breath.set(panting ? 1 + 0.02 * Math.sin(now / 160) : 1);
        setPanting(panting);

        if (panting) {
            setPose('capek');
        } else if (arrived || spot.atFloor || spot.jumping) {
            setPose(restingPose(layoutRef.current, state.current));
        } else {
            setPose(
                Math.floor(spot.step * 2) % 2 === 0 ? 'jalan-a' : 'jalan-b',
            );
        }

        state.frame =
            arrived && !panting ? 0 : window.requestAnimationFrame(advance);
    }

    function follow() {
        const state = mover.current;

        if (reduceMotion || pathCost(layoutRef.current) === 0) {
            state.current = state.target;
            place(state.current);
            setPose(restingPose(layoutRef.current, state.current));

            return;
        }

        if (state.frame === 0) {
            state.last = performance.now();
            state.frame = window.requestAnimationFrame(advance);
        }
    }

    function measure() {
        const box = column.current?.getBoundingClientRect();

        if (!box) {
            return;
        }

        const range = box.height - window.innerHeight;
        mover.current.target =
            range <= 0 ? 0 : Math.min(Math.max(-box.top / range, 0), 1);
        follow();
    }

    useMotionValueEvent(scrollY, 'change', measure);

    useEffect(() => {
        measure();
        place(mover.current.current);
        setPose(restingPose(layout, mover.current.current));
    }, [width, height]);

    useEffect(() => () => window.cancelAnimationFrame(mover.current.frame), []);

    const art = mascotArt[pose];
    const turnable = pose !== 'bawa' && pose !== 'santai' && pose !== 'capek';

    return (
        <div
            ref={column}
            aria-hidden
            className={cn(
                'pointer-events-none relative select-none',
                className,
            )}
        >
            {width > 0 && (
                <>
                    <svg
                        width={width}
                        height={height}
                        fill="none"
                        className="absolute inset-0"
                    >
                        <StairwellDecor layout={layout} />
                        {layout.flights.map((flight, index) => (
                            <StairFlight
                                key={index}
                                flight={flight}
                                layout={layout}
                                tone={
                                    index % 2 === 0
                                        ? 'fill-note-sky'
                                        : 'fill-note-mint'
                                }
                            />
                        ))}
                        {layout.landings.map((landing, index) => (
                            <rect
                                key={index}
                                x={landing.x}
                                y={landing.y}
                                width={landing.width}
                                height={landing.height}
                                rx={3}
                                strokeWidth={3}
                                className="fill-note-yellow stroke-foreground"
                            />
                        ))}
                    </svg>
                    <div
                        className="absolute bottom-0 left-1/2 w-full -translate-x-1/2"
                        style={{ maxWidth: CORNER_MAX_WIDTH }}
                    >
                        <PrintCorner className="block" />
                    </div>
                    <motion.img
                        src={art.src}
                        alt=""
                        draggable={false}
                        width={MASCOT_WIDTH}
                        style={{
                            left,
                            bottom,
                            height: (MASCOT_WIDTH * art.height) / art.width,
                            scaleX: turnable && !facingRight ? -1 : 1,
                            scaleY: breath,
                            originY: 1,
                        }}
                        className="absolute max-w-none"
                    />
                    <motion.div
                        style={{
                            left,
                            bottom,
                            width: MASCOT_WIDTH,
                            height: (MASCOT_WIDTH * art.height) / art.width,
                        }}
                        className="absolute"
                    >
                        <span className="absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 items-center gap-1 rounded-full bg-foreground/85 px-2 py-0.5 font-display text-[11px] leading-none font-bold whitespace-nowrap text-background">
                            <span className="size-1.5 rounded-full bg-highlight" />
                            Cipiw
                        </span>
                        {panting && <PantingMarks />}
                    </motion.div>
                </>
            )}
        </div>
    );
}
