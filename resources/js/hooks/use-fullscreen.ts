import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Membuka satu bingkai halaman (peta, tabel) memenuhi layar. Saat terbuka, bingkai dipindah ke <body> supaya tidak
 * tertutup header atau lapisan lain, dan scroll halaman dikunci. Esc atau klik pada elemen ber-`data-fullscreen-close`
 * menutupnya, lalu bingkai kembali ke tempat semula.
 *
 * `slotRef` dipasang di pembungkus yang menjaga tempat di halaman, `frameRef` di bingkai yang dipindah.
 */
export function useFullscreen() {
    const [expanded, setExpanded] = useState(false);
    const slotRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const slot = slotRef.current;
        const frame = frameRef.current;

        if (!slot || !frame) {
            return;
        }

        // Di luar akar React, klik tidak sampai ke onClick, jadi tombol tutup memakai pendengar klik biasa.
        function closeOnClick(event: MouseEvent) {
            if ((event.target as Element).closest('[data-fullscreen-close]')) {
                setExpanded(false);
            }
        }

        if (expanded) {
            document.body.appendChild(frame);
            frame.addEventListener('click', closeOnClick);
        }

        return () => {
            frame.removeEventListener('click', closeOnClick);
            slot.appendChild(frame);
        };
    }, [expanded]);

    useEffect(() => {
        if (!expanded) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setExpanded(false);
            }
        }

        window.addEventListener('keydown', closeOnEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', closeOnEscape);
        };
    }, [expanded]);

    return {
        expanded,
        open: () => setExpanded(true),
        slotRef,
        frameRef,
    };
}
