import type { OpenState } from '@/types';

const labels: Record<OpenState, string> = {
    open: 'Buka',
    closing_soon: 'Segera tutup',
    closed: 'Tutup',
};

const styles: Record<OpenState, string> = {
    open: 'bg-card text-status-open ring-1 ring-status-open/40',
    closing_soon: 'bg-card text-status-closing ring-1 ring-status-closing/40',
    closed: 'bg-card/70 text-muted-foreground ring-1 ring-foreground/20',
};

const sizes = {
    sm: {
        badge: 'gap-1 px-1.5 py-0.5 text-xs md:gap-1.5 md:px-2.5 md:py-1 md:text-sm',
        dot: 'size-1.5 md:size-2',
    },
    md: { badge: 'gap-1.5 px-2.5 py-1 text-sm', dot: 'size-2' },
};

/** Status buka sebagai label yang mudah terlihat, warnanya dari token di app.css. */
export function OpenStatusBadge({
    state,
    size = 'md',
}: {
    state: OpenState;
    size?: keyof typeof sizes;
}) {
    return (
        <span
            className={`inline-flex items-center rounded-md font-bold whitespace-nowrap ${sizes[size].badge} ${styles[state]}`}
        >
            <span
                className={`shrink-0 rounded-full bg-current ${sizes[size].dot}`}
                aria-hidden
            />
            {labels[state]}
        </span>
    );
}

const textColors: Record<OpenState, string> = {
    open: 'text-status-open',
    closing_soon: 'text-status-closing',
    closed: 'text-muted-foreground',
};

/** Versi ringan untuk tabel: titik dan kata saja, supaya tiap baris sama tinggi dan tidak ramai. */
export function OpenStatusText({ state }: { state: OpenState }) {
    return (
        <span
            className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${textColors[state]}`}
        >
            <span
                className="size-1.5 shrink-0 rounded-full bg-current"
                aria-hidden
            />
            {labels[state]}
        </span>
    );
}
