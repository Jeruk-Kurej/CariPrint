import { motion, useReducedMotion } from 'motion/react';
import { PaperStack } from '@/components/scenes/paper-stack';
import { cn } from '@/lib/utils';

const ink = 'stroke-foreground';

/**
 * Tali jemuran berisi hasil cetak yang dijepit, diikat dari sudut papan pin ke gantungan di dinding.
 * Kertasnya berayun pelan, kecuali pengguna meminta gerakan dikurangi.
 */
export function Clothesline() {
    const reduceMotion = useReducedMotion();
    const from = { x: 300, y: 18 };
    const to = { x: 904, y: 18 };
    const sag = 34;
    const pointAt = (t: number) => ({
        x: from.x + (to.x - from.x) * t,
        y: from.y + sag * 4 * t * (1 - t),
    });
    const sheets = [
        { t: 0.12, tone: 'fill-note-sky', tilt: -5 },
        { t: 0.3, tone: 'fill-note-pink', tilt: 4 },
        { t: 0.5, tone: 'fill-note-yellow', tilt: -3 },
        { t: 0.7, tone: 'fill-note-mint', tilt: 5 },
        { t: 0.88, tone: 'fill-highlight', tilt: -4 },
    ];

    return (
        <g>
            <path
                d={`M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${from.y + sag * 2} ${to.x} ${to.y}`}
                strokeWidth={3}
                className={ink}
            />
            <rect
                x={to.x - 7}
                y={to.y - 16}
                width={14}
                height={20}
                rx={3}
                strokeWidth={2.5}
                className={cn('fill-secondary', ink)}
            />
            {[from, to].map((end) => (
                <circle
                    key={end.x}
                    cx={end.x}
                    cy={end.y}
                    r={5}
                    strokeWidth={2.5}
                    className={cn('fill-card', ink)}
                />
            ))}
            {sheets.map(({ t, tone, tilt }, index) => {
                const { x, y } = pointAt(t);

                return (
                    <g key={t} transform={`rotate(${tilt} ${x} ${y})`}>
                        <motion.g
                            style={{
                                transformBox: 'fill-box',
                                originX: 0.5,
                                originY: 0,
                            }}
                            animate={
                                reduceMotion ? undefined : { rotate: [-3, 3] }
                            }
                            transition={{
                                duration: 1.6 + index * 0.35,
                                repeat: Infinity,
                                repeatType: 'mirror',
                                ease: 'easeInOut',
                            }}
                        >
                            <rect
                                x={x - 24}
                                y={y + 4}
                                width={48}
                                height={62}
                                rx={2}
                                strokeWidth={3}
                                className={cn('fill-card', ink)}
                            />
                            <rect
                                x={x - 17}
                                y={y + 12}
                                width={34}
                                height={22}
                                strokeWidth={2}
                                className={cn(tone, ink)}
                            />
                            <path
                                d={`M${x - 17} ${y + 44}H${x + 15}M${x - 17} ${y + 53}H${x + 5}`}
                                strokeWidth={3}
                                strokeLinecap="round"
                                className={ink}
                            />
                            <rect
                                x={x - 4}
                                y={y - 6}
                                width={8}
                                height={16}
                                rx={2}
                                strokeWidth={2}
                                className={cn('fill-primary', ink)}
                            />
                        </motion.g>
                    </g>
                );
            })}
        </g>
    );
}

/** Rak dinding berisi map dan gulungan kertas. */
export function Shelf() {
    const binders = [
        { x: 926, height: 70, tone: 'fill-primary' },
        { x: 952, height: 62, tone: 'fill-note-mint' },
        { x: 978, height: 70, tone: 'fill-note-pink' },
        { x: 1004, height: 66, tone: 'fill-note-sky' },
    ];

    return (
        <g transform="translate(0 -34)">
            {binders.map((binder) => (
                <g key={binder.x}>
                    <rect
                        x={binder.x}
                        y={130 - binder.height}
                        width={24}
                        height={binder.height}
                        rx={3}
                        strokeWidth={3}
                        className={cn(binder.tone, ink)}
                    />
                    <rect
                        x={binder.x + 6}
                        y={140 - binder.height}
                        width={12}
                        height={16}
                        rx={2}
                        strokeWidth={2}
                        className={cn('fill-card', ink)}
                    />
                </g>
            ))}
            <rect
                x={1032}
                y={68}
                width={24}
                height={64}
                rx={3}
                strokeWidth={3}
                transform="rotate(16 1032 132)"
                className={cn('fill-note-yellow', ink)}
            />
            {[1100, 1132].map((cx) => (
                <g key={cx}>
                    <rect
                        x={cx - 14}
                        y={102}
                        width={28}
                        height={28}
                        strokeWidth={3}
                        className={cn('fill-card', ink)}
                    />
                    <circle
                        cx={cx}
                        cy={116}
                        r={6}
                        strokeWidth={2.5}
                        className={cn('fill-secondary', ink)}
                    />
                </g>
            ))}
            <PaperStack x={1086} bottom={102} width={64} height={22} />
            <rect
                x={904}
                y={130}
                width={270}
                height={12}
                rx={3}
                strokeWidth={3.5}
                className={cn('fill-note-sky', ink)}
            />
            <path
                d="M930 142L944 160M1148 142L1134 160"
                strokeWidth={4}
                strokeLinecap="round"
                className={ink}
            />
        </g>
    );
}

/** Papan gabus berisi kertas yang dipin. */
export function PinBoard() {
    return (
        <g transform="translate(0 -42)">
            <rect
                x={176}
                y={56}
                width={130}
                height={96}
                rx={6}
                strokeWidth={4}
                className={cn('fill-note-yellow', ink)}
            />
            <rect
                x={188}
                y={68}
                width={44}
                height={56}
                strokeWidth={2.5}
                transform="rotate(-5 210 96)"
                className={cn('fill-card', ink)}
            />
            <rect
                x={242}
                y={72}
                width={52}
                height={40}
                strokeWidth={2.5}
                transform="rotate(4 268 92)"
                className={cn('fill-note-mint', ink)}
            />
            <circle cx={210} cy={70} r={5} className="fill-primary" />
            <circle cx={268} cy={74} r={5} className="fill-pink" />
            <path
                d="M246 126H290M198 136H226"
                strokeWidth={3}
                strokeLinecap="round"
                className={ink}
            />
        </g>
    );
}

/** Pesawat kertas yang melayang naik-turun di atas menara kertas. */
export function PaperPlane() {
    const reduceMotion = useReducedMotion();

    return (
        <motion.g
            animate={reduceMotion ? undefined : { y: [0, -8, 0], x: [0, 4, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        >
            <g transform="rotate(-10 110 60)">
                <path
                    d="M70 66L150 40L112 84L104 68Z"
                    strokeWidth={3}
                    strokeLinejoin="round"
                    className={cn('fill-card', ink)}
                />
                <path d="M104 68L150 40" strokeWidth={2.5} className={ink} />
                <path
                    d="M40 82C52 76 58 88 70 80"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeDasharray="4 6"
                    className={ink}
                />
            </g>
        </motion.g>
    );
}
