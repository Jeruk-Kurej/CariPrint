import { router } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SearchField } from '@/components/search-field';
import { shortAddress } from '@/lib/format';
import { pick } from '@/routes/compare';

type Suggestion = { name: string; slug: string; address: string };

function go(slugs: string[], term: string, replace: boolean) {
    router.get(
        pick().url,
        { tempat: slugs, cari: term || undefined },
        {
            preserveScroll: true,
            preserveState: true,
            replace,
            only: ['shops', 'rows', 'term', 'suggestions'],
        },
    );
}

/**
 * Memilih tempat yang mau dibandingkan: tempat terpilih bisa dilepas, dan sisanya dicari lewat kolom pencarian.
 * Pilihannya disimpan di alamat halaman, jadi bisa dibagikan.
 */
export function ShopPicker({
    picked,
    term,
    suggestions,
    max,
}: {
    picked: { name: string; slug: string }[];
    term: string;
    suggestions: Suggestion[];
    max: number;
}) {
    const [query, setQuery] = useState(term);
    const slugs = picked.map((shop) => shop.slug);
    const typed = useRef(false);

    useEffect(() => {
        if (!typed.current) {
            return;
        }

        const timer = window.setTimeout(() => go(slugs, query, true), 250);

        return () => window.clearTimeout(timer);
    }, [query]);

    return (
        <section
            aria-label="Pilih tempat yang dibandingkan"
            className="flex flex-col gap-3 paper-card p-4"
        >
            <div className="flex flex-wrap items-center gap-2">
                {picked.map((shop) => (
                    <button
                        key={shop.slug}
                        type="button"
                        onClick={() =>
                            go(
                                slugs.filter((slug) => slug !== shop.slug),
                                query,
                                false,
                            )
                        }
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-highlight px-3 text-sm font-semibold text-highlight-foreground"
                    >
                        {shop.name}
                        <X className="size-4" aria-hidden />
                        <span className="sr-only">Lepas dari perbandingan</span>
                    </button>
                ))}
                {picked.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        Belum ada tempat yang dipilih.
                    </p>
                )}
            </div>

            {picked.length < max ? (
                <>
                    <SearchField
                        value={query}
                        onChange={(value) => {
                            typed.current = true;
                            setQuery(value);
                        }}
                    />
                    {term.length >= 2 && suggestions.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            Tidak ada tempat yang cocok dengan “{term}”.
                        </p>
                    )}
                    {suggestions.length > 0 && (
                        <ul className="flex flex-col divide-y rounded-md border">
                            {suggestions.map((shop) => (
                                <li key={shop.slug}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            typed.current = false;
                                            setQuery('');
                                            go(
                                                [...slugs, shop.slug],
                                                '',
                                                false,
                                            );
                                        }}
                                        className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-secondary"
                                    >
                                        <span className="min-w-0">
                                            <span className="block font-semibold">
                                                {shop.name}
                                            </span>
                                            <span className="block truncate text-xs text-muted-foreground">
                                                {shortAddress(shop.address)}
                                            </span>
                                        </span>
                                        <Plus
                                            className="size-4 shrink-0"
                                            aria-hidden
                                        />
                                        <span className="sr-only">
                                            Tambahkan
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            ) : (
                <p className="text-sm text-muted-foreground">
                    Maksimal {max} tempat. Lepas salah satu kalau mau menukar.
                </p>
            )}
        </section>
    );
}
