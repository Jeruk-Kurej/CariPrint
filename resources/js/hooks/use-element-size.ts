import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

/** Lebar dan tinggi sebuah elemen, diukur ulang setiap ukurannya berubah. */
export function useElementSize(element: RefObject<HTMLElement | null>): {
    width: number;
    height: number;
} {
    const [size, setSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const target = element.current;

        if (!target) {
            return;
        }

        const observer = new ResizeObserver(([entry]) =>
            setSize({
                width: Math.round(entry.contentRect.width),
                height: Math.round(entry.contentRect.height),
            }),
        );
        observer.observe(target);

        return () => observer.disconnect();
    }, [element]);

    return size;
}
