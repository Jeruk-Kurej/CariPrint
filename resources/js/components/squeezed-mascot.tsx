import {
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useSpring,
    useTransform,
} from 'motion/react';
import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useFreeSpace } from '@/hooks/use-free-space';
import { mascotArt, mascotFrame } from '@/lib/mascot';
import type { MascotPose } from '@/lib/mascot';

/**
 * Maskot yang berdiri di ruang kosong tepat di bawah `ceiling`. Saat lantainya (`floor`) naik
 * karena halaman digeser, maskot tertekan ke `ceiling`: menahan, gepeng, lalu hilang. Ia tidak pernah
 * menutupi isi di atas atau di bawahnya. Hanya tampil di layar lebar.
 */
export function SqueezedMascot({
    ceiling,
    floor,
}: {
    ceiling: RefObject<HTMLElement | null>;
    floor: RefObject<HTMLElement | null>;
}) {
    const reduceMotion = useReducedMotion() ?? false;
    const box = useRef<HTMLDivElement>(null);
    const space = useFreeSpace(ceiling, floor);
    const eased = useSpring(space, { stiffness: 420, damping: 32 });
    const source = reduceMotion ? space : eased;
    const [pose, setPose] = useState<MascotPose | null>(null);

    const frameOf = (value: number) =>
        mascotFrame(value, box.current?.clientWidth ?? 0, !reduceMotion);
    const width = useTransform(source, (value) => frameOf(value).width);
    const height = useTransform(source, (value) => frameOf(value).height);
    const offset = useTransform(source, (value) => frameOf(value).offset);
    const opacity = useTransform(source, (value) => frameOf(value).opacity);

    useMotionValueEvent(source, 'change', (value) =>
        setPose(frameOf(value).pose),
    );

    return (
        <motion.div
            ref={box}
            aria-hidden
            style={{ height: space }}
            className="pointer-events-none absolute inset-x-0 top-full hidden overflow-hidden lg:block"
        >
            {pose && (
                <motion.img
                    key={pose}
                    src={mascotArt[pose].src}
                    alt=""
                    draggable={false}
                    style={{ width, height, marginTop: offset, opacity }}
                    initial={
                        reduceMotion ? false : { scaleX: 1.08, scaleY: 0.9 }
                    }
                    animate={{ scaleX: 1, scaleY: 1 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 14 }}
                    className="mx-auto block max-w-none origin-bottom select-none"
                />
            )}
        </motion.div>
    );
}
