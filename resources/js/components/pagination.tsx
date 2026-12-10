import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import { useState } from 'react';
import { pageItems } from '@/lib/pagination';
import { cn } from '@/lib/utils';

type Props = {
    page: number;
    totalPages: number;
    onChange: (page: number) => void;
};

const button =
    'size-11 items-center justify-center rounded-full border-2 text-sm font-semibold tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40';
const idle = 'border-foreground/15 bg-card hover:border-primary';

/**
 * Lompat ke halaman tertentu langsung dari navigasi: tombolnya (titik-titik, atau "Hal. x dari y" di ponsel) berubah
 * jadi kolom angka saat diketuk. Enter atau keluar dari kolom membuka halamannya, Esc membatalkan. Angka di luar
 * rentang dibulatkan ke halaman pertama atau terakhir.
 */
function PageJump({
    totalPages,
    onChange,
    className,
    children,
}: Pick<Props, 'totalPages' | 'onChange'> & {
    className: string;
    children: ReactNode;
}) {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState('');

    function close() {
        setEditing(false);
        setValue('');
    }

    function go(event?: FormEvent) {
        event?.preventDefault();
        const target = Math.round(Number(value));

        if (value.trim() !== '' && Number.isFinite(target)) {
            onChange(Math.min(Math.max(target, 1), totalPages));
        }

        close();
    }

    function cancelOnEscape(event: KeyboardEvent) {
        if (event.key === 'Escape') {
            close();
        }
    }

    if (!editing) {
        return (
            <button
                type="button"
                title="Ketik nomor halaman"
                aria-label={`Ketik nomor halaman, 1 sampai ${totalPages}`}
                onClick={() => setEditing(true)}
                className={className}
            >
                {children}
            </button>
        );
    }

    return (
        <form onSubmit={go} className="inline-flex">
            <input
                autoFocus
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="go"
                maxLength={String(totalPages).length}
                value={value}
                onChange={(event) =>
                    setValue(event.target.value.replace(/\D/gu, ''))
                }
                onKeyDown={cancelOnEscape}
                onBlur={() => go()}
                placeholder={`1–${totalPages}`}
                aria-label={`Nomor halaman, 1 sampai ${totalPages}`}
                className="h-11 w-20 rounded-full border-2 border-primary bg-background px-2 text-center text-sm font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
        </form>
    );
}

/**
 * Navigasi halaman bernomor. Tombol minimal 44px supaya mudah diketuk di ponsel. Titik-titik di antara nomor bisa
 * diketuk untuk mengetik halaman tujuan; di ponsel, label halaman yang dipakai untuk itu.
 */
export function Pagination({ page, totalPages, onChange }: Props) {
    if (totalPages <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Pilih halaman"
            className="flex flex-wrap items-center justify-center gap-2"
        >
            <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={page === 1}
                onClick={() => onChange(page - 1)}
                className={cn(button, idle, 'inline-flex')}
            >
                <ChevronLeft className="size-5" aria-hidden />
            </button>
            <span className="sm:hidden" aria-live="polite">
                <PageJump
                    totalPages={totalPages}
                    onChange={onChange}
                    className={cn(
                        button,
                        idle,
                        'inline-flex w-auto min-w-28 border-dashed px-4',
                    )}
                >
                    Hal. {page} dari {totalPages}
                </PageJump>
            </span>
            {pageItems(page, totalPages).map((item, index) =>
                item === 'gap' ? (
                    <span
                        key={`gap-${index}`}
                        className="hidden sm:inline-flex"
                    >
                        <PageJump
                            totalPages={totalPages}
                            onChange={onChange}
                            className={cn(
                                button,
                                'inline-flex border-dashed border-foreground/25 bg-transparent text-muted-foreground hover:border-primary hover:text-foreground',
                            )}
                        >
                            …
                        </PageJump>
                    </span>
                ) : (
                    <button
                        key={item}
                        type="button"
                        aria-label={`Halaman ${item}`}
                        aria-current={item === page ? 'page' : undefined}
                        onClick={() => onChange(item)}
                        className={cn(
                            button,
                            'hidden sm:inline-flex',
                            item === page
                                ? 'border-primary bg-primary text-primary-foreground'
                                : idle,
                        )}
                    >
                        {item}
                    </button>
                ),
            )}
            <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={page === totalPages}
                onClick={() => onChange(page + 1)}
                className={cn(button, idle, 'inline-flex')}
            >
                <ChevronRight className="size-5" aria-hidden />
            </button>
        </nav>
    );
}
