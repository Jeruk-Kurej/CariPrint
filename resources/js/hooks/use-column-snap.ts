import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

/**
 * Ukuran yang dibutuhkan supaya geseran tabel berhenti pas di awal kolom, bukan di tengah angka.
 * `stickyWidth` adalah lebar kolom nama yang menempel, `endSpace` ruang kosong di ujung kanan agar
 * geseran paling jauh pun jatuh di awal kolom.
 */
export function useColumnSnap(ref: RefObject<HTMLElement | null>) {
    const [layout, setLayout] = useState({ stickyWidth: 0, endSpace: 0 });
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const element = ref.current;
        const table = element?.querySelector('table');

        if (!element || !table) {
            return;
        }

        function measure() {
            const [name, ...cells] = table!.querySelectorAll<HTMLElement>(
                'tbody tr:first-child > :not([data-end])',
            );

            if (!name) {
                return;
            }

            const stickyWidth = name.offsetWidth;
            const added =
                table!.querySelector<HTMLElement>('[data-end]')?.offsetWidth ??
                0;
            const furthest =
                element!.scrollWidth - added - element!.clientWidth;
            const stop = cells
                .map((cell) => cell.offsetLeft - stickyWidth)
                .find((left) => left >= furthest);
            const endSpace = furthest > 1 && stop ? stop - furthest : 0;

            setLayout((current) =>
                current.stickyWidth === stickyWidth &&
                current.endSpace === endSpace
                    ? current
                    : { stickyWidth, endSpace },
            );
        }

        function track() {
            setScrolled(element!.scrollLeft > 0);
        }

        const observer = new ResizeObserver(measure);

        observer.observe(element);
        observer.observe(table);
        element.addEventListener('scroll', track, { passive: true });

        return () => {
            observer.disconnect();
            element.removeEventListener('scroll', track);
        };
    }, [ref]);

    return { ...layout, scrolled };
}
