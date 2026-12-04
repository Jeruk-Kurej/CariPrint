import {
    motion,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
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
    stairLayout,
    stairSpot,
} from '@/lib/mascot-stairs';
import type { Flight, StairLayout } from '@/lib/mascot-stairs';
import { cn } from '@/lib/utils';

const MASCOT_WIDTH = 92;
const IDLE_AFTER_MS = 450;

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
    const scrolled = useMotionValue(0);
    const eased = useSpring(scrolled, {
        stiffness: 420,
        damping: 42,
        mass: 0.5,
    });
    const progress = reduceMotion ? scrolled : eased;
    const left = useMotionValue(0);
    const bottom = useMotionValue(0);
    const [pose, setPose] = useState<MascotPose>('lambai');
    const [facingRight, setFacingRight] = useState(true);
    const idleTimer = useRef(0);

    function place(value: number) {
        const spot = stairSpot(layout, value);
        left.set(spot.x - MASCOT_WIDTH / 2);
        bottom.set(height - spot.y);
        setFacingRight(spot.toRight);

        return spot;
    }

    function measure() {
        const box = column.current?.getBoundingClientRect();

        if (!box) {
            return;
        }

        const range = box.height - window.innerHeight;
        scrolled.set(
            range <= 0 ? 0 : Math.min(Math.max(-box.top / range, 0), 1),
        );
    }

    useMotionValueEvent(scrollY, 'change', measure);

    useEffect(() => {
        measure();
        place(progress.get());
        setPose(restingPose(layout, progress.get()));
    }, [width, height]);

    useEffect(() => () => window.clearTimeout(idleTimer.current), []);

    useMotionValueEvent(progress, 'change', (value) => {
        const spot = place(value);
        window.clearTimeout(idleTimer.current);

        if (reduceMotion || spot.atFloor || spot.jumping) {
            setPose(restingPose(layout, value));

            return;
        }

        setPose(Math.floor(spot.step * 2) % 2 === 0 ? 'jalan-a' : 'jalan-b');
        idleTimer.current = window.setTimeout(
            () => setPose(restingPose(layout, progress.get())),
            IDLE_AFTER_MS,
        );
    });

    const art = mascotArt[pose];
    const turnable = pose !== 'bawa' && pose !== 'santai';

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
                        <PrintCorner variant="empty" className="block" />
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
                        }}
                        className="absolute max-w-none"
                    />
                </>
            )}
        </div>
    );
}
