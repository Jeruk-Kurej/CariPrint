import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { FormEvent, KeyboardEvent } from 'react';
import { useState } from 'react';

type Props = {
    page: number;
    totalPages: number;
    onChange: (page: number) => void;
};

const arrow =
    'inline-flex size-11 items-center justify-center rounded-full border-2 border-foreground/15 bg-card transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40';

/**
 * Nomor halaman aktif yang bisa langsung diketik. Enter atau keluar dari kolom membuka halamannya, Esc mengembalikan
 * nomor semula, dan angka di luar rentang dibulatkan ke halaman pertama atau terakhir.
 */
function PageField({ page, totalPages, onChange }: Props) {
    const [draft, setDraft] = useState(String(page));

    function commit(event?: FormEvent) {
        event?.preventDefault();
        const target = Number(draft);

        if (draft === '' || !Number.isFinite(target)) {
            setDraft(String(page));

            return;
        }

        const clamped = Math.min(Math.max(target, 1), totalPages);
        setDraft(String(clamped));

        if (clamped !== page) {
            onChange(clamped);
        }
    }

    function revertOnEscape(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Escape') {
            setDraft(String(page));
            event.currentTarget.blur();
        }
    }

    return (
        <form onSubmit={commit}>
            <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="go"
                maxLength={String(totalPages).length}
                value={draft}
                onChange={(event) =>
                    setDraft(event.target.value.replace(/\D/gu, ''))
                }
                onFocus={(event) => event.currentTarget.select()}
                onKeyDown={revertOnEscape}
                onBlur={() => commit()}
                aria-label={`Halaman, 1 sampai ${totalPages}`}
                title="Ketik nomor halaman"
                className="h-11 w-16 rounded-full border-2 border-foreground/15 bg-card text-center text-sm font-bold tabular-nums transition-colors outline-none hover:border-primary focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring"
            />
        </form>
    );
}

/**
 * Navigasi halaman ringkas: panah sebelumnya dan berikutnya, dengan nomor halaman aktif yang bisa diketik untuk
 * lompat langsung. Satu bentuk untuk ponsel dan layar lebar. Tombol minimal 44px supaya mudah diketuk.
 */
export function Pagination({ page, totalPages, onChange }: Props) {
    if (totalPages <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Pilih halaman"
            className="flex items-center justify-center gap-3"
        >
            <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={page === 1}
                onClick={() => onChange(page - 1)}
                className={arrow}
            >
                <ChevronLeft className="size-5" aria-hidden />
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold">
                <span>Halaman</span>
                <PageField
                    key={page}
                    page={page}
                    totalPages={totalPages}
                    onChange={onChange}
                />
                <span className="tabular-nums">dari {totalPages}</span>
            </div>
            <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={page === totalPages}
                onClick={() => onChange(page + 1)}
                className={arrow}
            >
                <ChevronRight className="size-5" aria-hidden />
            </button>
        </nav>
    );
}
