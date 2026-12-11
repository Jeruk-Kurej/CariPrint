import { useAnimationFrame, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { mascotArt } from '@/lib/mascot';
import type { MascotPose } from '@/lib/mascot';
import { ROOM_START_SECONDS, roomFrame } from '@/lib/room-mascot';
import type { RoomFrame } from '@/lib/room-mascot';

/** Skala gambar maskot di ruang print: semua pose digambar dalam satuan yang sama. */
const SCALE = 172 / mascotArt.duduk.width;
const RESTING = roomFrame(ROOM_START_SECONDS);

type Look = Pick<RoomFrame, 'pose' | 'blendPose' | 'facingLeft'>;

function PoseImage({
    pose,
    imageRef,
}: {
    pose: MascotPose;
    imageRef?: React.Ref<SVGImageElement>;
}) {
    const art = mascotArt[pose];
    const width = art.width * SCALE;
    const height = art.height * SCALE;

    return (
        <image
            ref={imageRef}
            href={art.src}
            x={-width / 2}
            y={-height}
            width={width}
            height={height}
        />
    );
}

/** Papan nama kecil di atas kepala, sama seperti Cipiw di tangga. Tidak ikut berbalik arah supaya tulisannya terbaca. */
function NamePlate({ pose }: { pose: MascotPose }) {
    const top = -mascotArt[pose].height * SCALE - 10;

    return (
        <g transform={`translate(0 ${top})`} className="select-none">
            <rect
                x={-28}
                y={-16}
                width={56}
                height={18}
                rx={9}
                className="fill-foreground opacity-85"
            />
            <circle cx={-17} cy={-7} r={3} className="fill-highlight" />
            <text
                x={-9}
                y={-3}
                className="fill-background font-display text-[11px] font-bold"
            >
                Cipiw
            </text>
        </g>
    );
}

/**
 * Maskot ruang print yang terus bergerak mengikuti `roomFrame`. Bentuk dan posisinya diubah langsung tiap frame,
 * sedangkan pose hanya dirender ulang saat berganti; transparansi pose baru dipasang setelah render itu, supaya
 * pose lama tidak sempat muncul sekejap. Kalau pengguna meminta gerakan dikurangi, maskot hanya duduk.
 */
export function RoomMascot() {
    const reduceMotion = useReducedMotion() ?? false;
    const body = useRef<SVGGElement>(null);
    const base = useRef<SVGImageElement>(null);
    const overlay = useRef<SVGImageElement>(null);
    const [look, setLook] = useState<Look>(RESTING);
    const blend = useRef(RESTING.blend);

    function showBlend() {
        base.current?.setAttribute('opacity', String(1 - blend.current));
        overlay.current?.setAttribute('opacity', String(blend.current));
    }

    useLayoutEffect(showBlend, [look]);

    useEffect(() => {
        Object.values(mascotArt).forEach((art) => {
            new Image().src = art.src;
        });
    }, []);

    useAnimationFrame((time) => {
        if (reduceMotion || !body.current) {
            return;
        }

        const frame = roomFrame(ROOM_START_SECONDS + time / 1000);
        body.current.setAttribute(
            'transform',
            `translate(${frame.x} ${frame.y}) rotate(${frame.rotate}) scale(${frame.scaleX} ${frame.scaleY})`,
        );
        blend.current = frame.blend;

        if (
            frame.pose !== look.pose ||
            frame.blendPose !== look.blendPose ||
            frame.facingLeft !== look.facingLeft
        ) {
            setLook({
                pose: frame.pose,
                blendPose: frame.blendPose,
                facingLeft: frame.facingLeft,
            });

            return;
        }

        showBlend();
    });

    return (
        <g ref={body} transform={`translate(${RESTING.x} ${RESTING.y})`}>
            <g transform={look.facingLeft ? 'scale(-1 1)' : undefined}>
                <PoseImage pose={look.pose} imageRef={base} />
                {look.blendPose && (
                    <PoseImage pose={look.blendPose} imageRef={overlay} />
                )}
            </g>
            <NamePlate pose={look.pose} />
        </g>
    );
}
