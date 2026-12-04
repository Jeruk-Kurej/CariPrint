import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import { mascotArt } from '@/lib/mascot';
import { cn } from '@/lib/utils';

const ink = 'stroke-foreground';

/** Rim kertas dengan label "A4" di tengahnya. */
function Ream({
    x,
    y,
    width,
    tone,
}: {
    x: number;
    y: number;
    width: number;
    tone: string;
}) {
    const label = x + width / 2;

    return (
        <g>
            <rect
                x={x}
                y={y}
                width={width}
                height={38}
                rx={4}
                strokeWidth={4}
                className={cn(tone, ink)}
            />
            <rect
                x={label - 22}
                y={y + 7}
                width={44}
                height={24}
                rx={3}
                strokeWidth={3}
                className={cn('fill-card', ink)}
            />
            <text
                x={label}
                y={y + 25}
                textAnchor="middle"
                className="fill-foreground font-display text-[15px] font-extrabold"
            >
                A4
            </text>
        </g>
    );
}

/** Kertas yang keluar dari printer, berulang terus. Diam di tempat kalau pengguna meminta gerakan dikurangi. */
function PrintingSheet({ clip }: { clip: string }) {
    const reduceMotion = useReducedMotion();

    return (
        <g clipPath={`url(#${clip})`}>
            <motion.g
                initial={false}
                animate={
                    reduceMotion
                        ? { y: 0, opacity: 1 }
                        : { y: [-44, 0, 0, 0], opacity: [1, 1, 1, 0] }
                }
                transition={{
                    duration: 3.4,
                    times: [0, 0.5, 0.85, 1],
                    repeat: reduceMotion ? 0 : Infinity,
                    repeatDelay: 0.5,
                    ease: 'easeOut',
                }}
            >
                <rect
                    x={128}
                    y={122}
                    width={134}
                    height={44}
                    strokeWidth={4}
                    className={cn('fill-card', ink)}
                />
                <path
                    d="M142 134H228M142 146H246"
                    strokeWidth={4}
                    strokeLinecap="round"
                    className={ink}
                />
                <path
                    d="M142 157H200"
                    strokeWidth={8}
                    className="stroke-highlight"
                />
            </motion.g>
        </g>
    );
}

/**
 * Pojok print: meja, printer yang sedang mencetak, gelas pensil, dan rim kertas. Hanya hiasan untuk ruang kosong
 * yang lebar. `sit`: maskot duduk di atas tumpukan rim. `empty`: sisi kanan dibiarkan kosong untuk maskot yang datang.
 */
export function PrintCorner({
    variant,
    className,
}: {
    variant: 'sit' | 'empty';
    className?: string;
}) {
    const slot = useId();

    return (
        <svg
            viewBox="0 0 600 300"
            fill="none"
            aria-hidden
            className={cn('pointer-events-none select-none', className)}
        >
            <defs>
                <clipPath id={slot}>
                    <rect x={100} y={124} width={190} height={60} />
                </clipPath>
            </defs>

            {/* --- Wall note --- */}
            <g transform="rotate(-6 54 70)">
                <rect
                    x={24}
                    y={40}
                    width={62}
                    height={60}
                    rx={3}
                    strokeWidth={4}
                    className={cn('fill-note-yellow', ink)}
                />
                <path
                    d="M36 62H74M36 74H66M36 86H70"
                    strokeWidth={4}
                    strokeLinecap="round"
                    className={ink}
                />
                <circle
                    cx={55}
                    cy={44}
                    r={6}
                    strokeWidth={3}
                    className={cn('fill-primary', ink)}
                />
            </g>

            {/* --- Floor and desk --- */}
            <path
                d="M8 292H592"
                strokeWidth={5}
                strokeLinecap="round"
                className={ink}
            />
            <path
                d="M64 190V290M336 190V290"
                strokeWidth={12}
                strokeLinecap="round"
                className={ink}
            />
            <rect
                x={232}
                y={188}
                width={90}
                height={42}
                rx={4}
                strokeWidth={4}
                className={cn('fill-note-sky', ink)}
            />
            <path
                d="M266 210H288"
                strokeWidth={5}
                strokeLinecap="round"
                className={ink}
            />
            <rect
                x={40}
                y={170}
                width={320}
                height={20}
                rx={6}
                strokeWidth={5}
                className={cn('fill-note-sky', ink)}
            />

            {/* --- Printer --- */}
            <path
                d="M120 96L138 44H252L262 96Z"
                strokeWidth={5}
                strokeLinejoin="round"
                className={cn('fill-card', ink)}
            />
            <path
                d="M150 60H240M146 74H232"
                strokeWidth={4}
                strokeLinecap="round"
                className={ink}
            />
            <rect
                x={90}
                y={92}
                width={210}
                height={78}
                rx={14}
                strokeWidth={5}
                className={cn('fill-secondary', ink)}
            />
            <rect
                x={226}
                y={101}
                width={44}
                height={14}
                rx={4}
                strokeWidth={4}
                className={cn('fill-note-mint', ink)}
            />
            <circle
                cx={284}
                cy={108}
                r={6}
                strokeWidth={3}
                className={cn('fill-highlight', ink)}
            />
            <circle cx={108} cy={108} r={6} className="fill-status-open" />
            <rect
                x={118}
                y={120}
                width={154}
                height={9}
                rx={4.5}
                className="fill-foreground"
            />
            <PrintingSheet clip={slot} />
            <path
                d="M104 162H286L298 176H92Z"
                strokeWidth={5}
                strokeLinejoin="round"
                className={cn('fill-card', ink)}
            />

            {/* --- Pencil cup --- */}
            <path
                d="M326 140L318 116M340 140L346 112"
                strokeWidth={6}
                strokeLinecap="round"
                className="stroke-primary"
            />
            <path
                d="M316 140H350V162C350 167 347 170 342 170H324C319 170 316 167 316 162Z"
                strokeWidth={4}
                strokeLinejoin="round"
                className={cn('fill-note-pink', ink)}
            />

            {/* --- Paper reams, and the mascot when it sits on them --- */}
            {variant === 'sit' ? (
                <>
                    <Ream x={420} y={252} width={140} tone="fill-note-yellow" />
                    <Ream x={430} y={214} width={124} tone="fill-note-mint" />
                    <image
                        href={mascotArt.duduk.src}
                        x={406}
                        y={75}
                        width={172}
                        height={170}
                    />
                </>
            ) : (
                <Ream x={92} y={252} width={124} tone="fill-note-yellow" />
            )}
        </svg>
    );
}
