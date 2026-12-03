import { useMotionValue } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Tinggi ruang kosong antara bawah `ceiling` dan lantainya, yaitu bawah `floor` atau bawah layar,
 * mana yang lebih dulu. Diukur ulang saat halaman digeser atau ukurannya berubah.
 */
export function useFreeSpace(
    ceiling: RefObject<HTMLElement | null>,
    floor: RefObject<HTMLElement | null>,
): MotionValue<number> {
    const space = useMotionValue(0);

    useEffect(() => {
        const top = ceiling.current;
        const bottom = floor.current;

        if (!top || !bottom) {
            return;
        }

        let frame = 0;

        function measure() {
            frame = 0;
            const floorLine = Math.min(
                window.innerHeight,
                bottom!.getBoundingClientRect().bottom,
            );
            space.set(
                Math.max(0, floorLine - top!.getBoundingClientRect().bottom),
            );
        }

        function schedule() {
            if (!frame) {
                frame = requestAnimationFrame(measure);
            }
        }

        const observer = new ResizeObserver(schedule);
        observer.observe(top);
        observer.observe(bottom);
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        measure();

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, [ceiling, floor, space]);

    return space;
}
