import { PaperStack, Tower } from '@/components/scenes/paper-stack';
import { PrintDesk, Ream } from '@/components/scenes/print-corner';
import {
    Clothesline,
    PaperPlane,
    PinBoard,
    Shelf,
} from '@/components/scenes/print-room-wall';
import { mascotArt } from '@/lib/mascot';
import { cn } from '@/lib/utils';

const ink = 'stroke-foreground';
const FLOOR = 372;

/**
 * Ruang print yang penuh kertas tapi tertata: menara rim, jemuran hasil cetak, rak map, papan pin, meja printer,
 * dan maskot yang duduk di atas tumpukan rim. Hanya hiasan untuk ruang kosong yang lebar.
 */
export function PrintRoom({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 1200 380"
            fill="none"
            aria-hidden
            className={cn('pointer-events-none select-none', className)}
        >
            <ellipse
                cx={600}
                cy={FLOOR}
                rx={300}
                ry={12}
                className="fill-note-pink/60"
            />
            <Clothesline />
            <PinBoard />
            <Shelf />
            <PaperPlane />

            <Tower
                floor={FLOOR}
                x={30}
                width={120}
                layers={[
                    { kind: 'ream', tone: 'fill-note-yellow' },
                    { kind: 'ream', tone: 'fill-note-mint' },
                    { kind: 'stack', tone: 'fill-card', tied: true },
                    { kind: 'ream', tone: 'fill-note-sky' },
                    { kind: 'stack', tone: 'fill-card' },
                    { kind: 'ream', tone: 'fill-note-pink' },
                    { kind: 'stack', tone: 'fill-card' },
                ]}
            />
            <Tower
                floor={FLOOR}
                x={168}
                width={110}
                layers={[
                    { kind: 'stack', tone: 'fill-card', tied: true },
                    { kind: 'ream', tone: 'fill-note-sky' },
                    { kind: 'stack', tone: 'fill-card' },
                ]}
            />
            <PaperStack x={290} bottom={FLOOR} width={70} height={24} />

            <g transform="translate(380 80)">
                <PrintDesk />
                <Ream x={92} y={252} width={124} tone="fill-note-yellow" />
            </g>

            <Tower
                floor={FLOOR}
                x={790}
                width={100}
                layers={[
                    { kind: 'stack', tone: 'fill-card' },
                    { kind: 'stack', tone: 'fill-card', tied: true },
                    { kind: 'ream', tone: 'fill-note-mint' },
                ]}
            />
            <Tower
                floor={FLOOR}
                x={960}
                width={150}
                layers={[
                    { kind: 'ream', tone: 'fill-note-yellow' },
                    { kind: 'ream', tone: 'fill-note-mint' },
                    { kind: 'stack', tone: 'fill-card' },
                ]}
            />
            <image
                href={mascotArt.duduk.src}
                x={949}
                y={127}
                width={172}
                height={170}
            />
            <PaperStack x={1122} bottom={FLOOR} width={56} height={44} tied />

            <path
                d={`M8 ${FLOOR}H1192`}
                strokeWidth={5}
                strokeLinecap="round"
                className={ink}
            />
        </svg>
    );
}
