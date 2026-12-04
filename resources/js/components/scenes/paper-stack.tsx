import { Ream } from '@/components/scenes/print-corner';
import { cn } from '@/lib/utils';

const ink = 'stroke-foreground';

/** Tumpukan kertas lepas: sisinya bergaris supaya terlihat lembar demi lembar. */
export function PaperStack({
    x,
    bottom,
    width,
    height,
    tone = 'fill-card',
    tied = false,
}: {
    x: number;
    bottom: number;
    width: number;
    height: number;
    tone?: string;
    tied?: boolean;
}) {
    const top = bottom - height;
    const sheets = Array.from(
        { length: Math.floor(height / 7) - 1 },
        (_, index) => top + (index + 1) * 7,
    );

    return (
        <g>
            <rect
                x={x}
                y={top}
                width={width}
                height={height}
                rx={2}
                strokeWidth={3.5}
                className={cn(tone, ink)}
            />
            <path
                d={sheets
                    .map((y) => `M${x + 6} ${y}H${x + width - 6}`)
                    .join('')}
                strokeWidth={1.5}
                className="stroke-foreground/40"
            />
            {tied && (
                <path
                    d={`M${x + width / 2} ${top}V${bottom}M${x + width / 2} ${top}c-12 -14 -22 -4 0 0c12 -14 22 -4 0 0`}
                    strokeWidth={3}
                    strokeLinecap="round"
                    className="stroke-primary"
                />
            )}
        </g>
    );
}

/** Menara rim dan tumpukan kertas yang tinggi tapi rapi, tiap lapis sedikit bergeser. */
export function Tower({
    x,
    floor,
    width,
    layers,
}: {
    x: number;
    floor: number;
    width: number;
    layers: { kind: 'ream' | 'stack'; tone: string; tied?: boolean }[];
}) {
    let bottom = floor;

    return (
        <g>
            {layers.map((layer, index) => {
                const shift = index % 2 === 0 ? 0 : 6;
                const inset = index * 2;
                const layerX = x + shift + inset;
                const layerWidth = width - inset * 2;
                const height = layer.kind === 'ream' ? 38 : 30;
                bottom -= height;

                return layer.kind === 'ream' ? (
                    <Ream
                        key={index}
                        x={layerX}
                        y={bottom}
                        width={layerWidth}
                        tone={layer.tone}
                    />
                ) : (
                    <PaperStack
                        key={index}
                        x={layerX}
                        bottom={bottom + height}
                        width={layerWidth}
                        height={height}
                        tone={layer.tone}
                        tied={layer.tied}
                    />
                );
            })}
        </g>
    );
}
