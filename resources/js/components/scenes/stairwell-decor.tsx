import type { StairLayout } from '@/lib/mascot-stairs';
import { cn } from '@/lib/utils';

const ink = 'stroke-foreground';

type Spot = { x: number; y: number };

/** Kertas berisi gambar pemandangan, seperti hasil cetak poster yang ditempel di dinding. */
function Poster({ x, y }: Spot) {
    return (
        <g transform={`translate(${x - 42} ${y - 56})`}>
            <rect
                width={84}
                height={112}
                rx={3}
                strokeWidth={3}
                className={cn('fill-card', ink)}
            />
            <rect
                x={10}
                y={10}
                width={64}
                height={58}
                strokeWidth={2.5}
                className={cn('fill-note-sky', ink)}
            />
            <circle
                cx={56}
                cy={26}
                r={8}
                strokeWidth={2.5}
                className={cn('fill-highlight', ink)}
            />
            <path
                d="M10 68L32 40L46 56L56 46L74 68Z"
                strokeWidth={2.5}
                strokeLinejoin="round"
                className={cn('fill-note-mint', ink)}
            />
            <rect
                x={10}
                y={80}
                width={50}
                height={4}
                className="fill-foreground"
            />
            <rect
                x={10}
                y={91}
                width={36}
                height={4}
                className="fill-foreground"
            />
            <rect
                x={28}
                y={-8}
                width={28}
                height={14}
                transform="rotate(-6 42 0)"
                className="fill-note-pink opacity-90"
            />
        </g>
    );
}

/** Daftar harga yang dipaku di dinding. */
function PriceSheet({ x, y }: Spot) {
    return (
        <g transform={`translate(${x - 40} ${y - 54})`}>
            <rect
                width={80}
                height={108}
                rx={3}
                strokeWidth={3}
                className={cn('fill-card', ink)}
            />
            <circle
                cx={40}
                cy={0}
                r={6}
                strokeWidth={2.5}
                className={cn('fill-primary', ink)}
            />
            <text
                x={40}
                y={28}
                textAnchor="middle"
                className="fill-foreground font-display text-[13px] font-extrabold"
            >
                HARGA
            </text>
            {[46, 64, 82].map((row) => (
                <g key={row}>
                    <rect
                        x={10}
                        y={row}
                        width={28}
                        height={4}
                        className="fill-foreground"
                    />
                    <text
                        x={70}
                        y={row + 6}
                        textAnchor="end"
                        className="fill-primary font-display text-[11px] font-extrabold"
                    >
                        Rp
                    </text>
                </g>
            ))}
        </g>
    );
}

/** Kertas catatan miring dengan pin. */
function StickyNote({ x, y }: Spot) {
    return (
        <g transform={`translate(${x - 39} ${y - 39}) rotate(-6 39 39)`}>
            <rect
                width={78}
                height={78}
                rx={2}
                strokeWidth={3}
                className={cn('fill-note-yellow', ink)}
            />
            <circle
                cx={39}
                cy={8}
                r={6}
                strokeWidth={2.5}
                className={cn('fill-pink', ink)}
            />
            {[28, 42, 56].map((line, index) => (
                <rect
                    key={line}
                    x={12}
                    y={line}
                    width={index === 2 ? 32 : 54}
                    height={4}
                    className="fill-foreground"
                />
            ))}
        </g>
    );
}

/** Jam dinding, jam buka tempat print jadi patokan. */
function WallClock({ x, y }: Spot) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={36} strokeWidth={3} className={cn('fill-card', ink)} />
            <circle
                r={28}
                strokeWidth={2}
                className={cn('fill-note-mint', ink)}
            />
            <path
                d="M0 0V-18M0 0L13 7"
                strokeWidth={3.5}
                strokeLinecap="round"
                className={ink}
            />
            <circle r={4} className="fill-foreground" />
        </g>
    );
}

const wallItems = [Poster, PriceSheet, StickyNote, WallClock];

/** Lampu gantung di atas putaran pertama. */
function HangingLamp({ x, y }: Spot) {
    return (
        <g>
            <path d={`M${x} 0V${y}`} strokeWidth={3} className={ink} />
            <path
                d={`M${x - 14} ${y}H${x + 14}L${x + 30} ${y + 28}H${x - 30}Z`}
                strokeWidth={3}
                strokeLinejoin="round"
                className={cn('fill-highlight', ink)}
            />
            <circle
                cx={x}
                cy={y + 34}
                r={7}
                strokeWidth={2.5}
                className={cn('fill-note-yellow', ink)}
            />
        </g>
    );
}

/** Papan nomor lantai di dinding bawah bordes. */
function FloorSign({ x, y, floor }: Spot & { floor: number }) {
    return (
        <g transform={`translate(${x - 28} ${y})`}>
            <rect
                width={56}
                height={28}
                rx={5}
                strokeWidth={3}
                className={cn('fill-card', ink)}
            />
            <text
                x={28}
                y={19}
                textAnchor="middle"
                className="fill-foreground font-display text-[13px] font-extrabold"
            >
                Lt. {floor}
            </text>
        </g>
    );
}

/**
 * Isi dinding tangga: nomor lantai di bawah tiap bordes (kecuali yang terakhir, tepat di atas pojok printer), hiasan dinding di ruang segitiga di antara dua putaran,
 * dan lampu gantung di atas. Semuanya diam, hanya hiasan.
 */
export function StairwellDecor({ layout }: { layout: StairLayout }) {
    const { landings } = layout;

    if (landings.length < 2) {
        return null;
    }

    const left = landings[0].x;
    const right = landings[1].x + landings[1].width;
    const across = right - left;
    const first = landings[0];

    return (
        <g>
            <HangingLamp x={left + across * 0.74} y={first.y + 16} />
            {landings.slice(1, -1).map((landing, index) => {
                const Item = wallItems[index % wallItems.length];
                const atRight = landing.x > left;

                return (
                    <Item
                        key={index}
                        x={left + across * (atRight ? 0.3 : 0.7)}
                        y={landing.y + landing.height / 2}
                    />
                );
            })}
            {landings.slice(0, -1).map((landing, index) => (
                <FloorSign
                    key={index}
                    x={landing.x + landing.width / 2}
                    y={landing.y + landing.height + 12}
                    floor={landings.length - index}
                />
            ))}
        </g>
    );
}
