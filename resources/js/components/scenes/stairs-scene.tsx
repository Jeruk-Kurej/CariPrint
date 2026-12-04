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
import { useElementSize } from '@/hooks/use-element-size';
import { mascotArt } from '@/lib/mascot';
import type { MascotPose } from '@/lib/mascot';
import { CORNER_MAX_WIDTH, stairLayout, stairSpot } from '@/lib/mascot-stairs';
import type { Flight, StairLayout } from '@/lib/mascot-stairs';
import { cn } from '@/lib/utils';

const MASCOT_WIDTH = 92;
const SLAB = 18;
const IDLE_AFTER_MS = 450;

/** Satu putaran tangga: anak tangga di atas dan sisi miring di bawahnya. */
function StairFlight({
    flight,
    run,
    tone,
}: {
    flight: Flight;
    run: number;
    tone: string;
}) {
    const byX = [...flight.treads].sort((a, b) => a.x - b.x);
    const start = byX[0];
    const end = { x: byX[byX.length - 1].x + run, y: byX[byX.length - 1].y };
    const profile = byX
        .map((tread) => `L${tread.x} ${tread.y}H${tread.x + run}`)
        .join('');

    return (
        <path
            d={`M${start.x} ${start.y}${profile}L${end.x} ${end.y + SLAB}L${start.x} ${start.y + SLAB}Z`}
            strokeWidth={3}
            strokeLinejoin="round"
            className={cn('stroke-foreground', tone)}
        />
    );
}

function restingPose(layout: StairLayout, progress: number): MascotPose {
    if (stairSpot(layout, progress).atFloor) {
        return 'bawa';
    }

    return progress < 0.02 ? 'lambai' : 'santai';
}

/**
 * Kolom kanan asisten cetak: tangga zig-zag yang dituruni maskot mengikuti scroll, sampai ke pojok printer di
 * bawah. Saat digeser maskot berjalan, saat diam ia bersantai, di atas melambai, dan di bawah memegang hasil cetak.
 * Hanya hiasan dan hanya tampil di layar lebar.
 */
export function StairsScene({ className }: { className?: string }) {
    const column = useRef<HTMLDivElement>(null);
    const { width, height } = useElementSize(column);
    const layout = stairLayout(width, height);
    const reduceMotion = useReducedMotion() ?? false;
    const { scrollYProgress } = useScroll({
        target: column,
        offset: ['start start', 'end end'],
    });
    const eased = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
    const progress = reduceMotion ? scrollYProgress : eased;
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

    useEffect(() => {
        place(progress.get());
        setPose(restingPose(layout, progress.get()));
    }, [width, height]);

    useEffect(() => () => window.clearTimeout(idleTimer.current), []);

    useMotionValueEvent(progress, 'change', (value) => {
        const spot = place(value);
        window.clearTimeout(idleTimer.current);

        if (reduceMotion || spot.atFloor) {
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
    const walking = pose === 'jalan-a' || pose === 'jalan-b';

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
                        {layout.flights.map((flight, index) => (
                            <StairFlight
                                key={index}
                                flight={flight}
                                run={layout.run}
                                tone={
                                    index % 2 === 0
                                        ? 'fill-note-sky'
                                        : 'fill-note-mint'
                                }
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
                            scaleX: walking && !facingRight ? -1 : 1,
                        }}
                        className="absolute max-w-none"
                    />
                </>
            )}
        </div>
    );
}
