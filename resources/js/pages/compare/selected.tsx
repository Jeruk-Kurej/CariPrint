import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Link2, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PickedTable } from '@/components/compare/picked-table';
import type { PickedShopColumn } from '@/components/compare/picked-table';
import { EmptyState } from '@/components/directory/empty-state';
import { PageTitle } from '@/components/page-header';
import { SwitchField } from '@/components/switch-field';
import { Button } from '@/components/ui/button';
import { useComparePicks } from '@/hooks/use-compare-picks';
import type { CompareRow } from '@/lib/compare';
import { pickedUrl } from '@/lib/compare';
import { index as compareIndex } from '@/routes/compare';

type Props = {
    shops: PickedShopColumn[];
    rows: CompareRow[];
};

/** Baris yang harganya sama persis di semua tempat tidak membantu memilih, jadi bisa disembunyikan. */
function differs(row: CompareRow): boolean {
    return new Set(row.prices).size > 1;
}

export default function CompareSelected({ shops, rows }: Props) {
    const { limit, replaceAll } = useComparePicks();
    const [onlyDifferent, setOnlyDifferent] = useState(false);
    const slugs = shops.map((shop) => shop.slug).join(',');

    useEffect(() => {
        if (shops.length > 0) {
            replaceAll(shops.map(({ slug, name }) => ({ slug, name })));
        }
    }, [slugs]);

    function removeShop(slug: string) {
        const rest = shops.filter((shop) => shop.slug !== slug);
        replaceAll(rest.map(({ slug, name }) => ({ slug, name })));
        router.get(
            pickedUrl(rest.map((shop) => shop.slug)),
            {},
            { preserveScroll: true },
        );
    }

    async function copyLink() {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link perbandingan disalin');
    }

    const visibleRows = onlyDifferent ? rows.filter(differs) : rows;

    return (
        <>
            <Head title="Bandingkan tempat pilihan" />
            <main className="flex w-full flex-col gap-6 px-4 py-8 sm:py-12">
                <header className="flex flex-col gap-3">
                    <Link
                        href={compareIndex().url}
                        className="-my-2 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" aria-hidden />
                        Semua harga
                    </Link>
                    <PageTitle>Bandingkan tempat pilihan</PageTitle>
                    <p className="max-w-2xl text-muted-foreground">
                        Harga tempat yang kamu pilih, berdampingan. Kirim link
                        halaman ini ke temanmu supaya mereka melihat
                        perbandingan yang sama.
                    </p>
                </header>

                {shops.length < 2 ? (
                    <EmptyState
                        title="Pilih minimal 2 tempat dulu"
                        hint="Tekan tombol + di tabel Bandingkan harga untuk memilih tempat."
                    >
                        <Button asChild className="mt-3 min-h-11">
                            <Link href={compareIndex().url}>
                                Ke tabel harga
                            </Link>
                        </Button>
                    </EmptyState>
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <SwitchField
                                label="Tampilkan yang beda saja"
                                checked={onlyDifferent}
                                onChange={setOnlyDifferent}
                            />
                            <div className="flex flex-wrap gap-2">
                                {shops.length < limit && (
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="min-h-11"
                                    >
                                        <Link href={compareIndex().url}>
                                            <Plus aria-hidden />
                                            Tambah tempat
                                        </Link>
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="min-h-11"
                                    onClick={copyLink}
                                >
                                    <Link2 aria-hidden />
                                    Salin link
                                </Button>
                            </div>
                        </div>
                        {visibleRows.length === 0 ? (
                            <EmptyState
                                title="Harganya sama semua"
                                hint="Matikan Tampilkan yang beda saja untuk melihat semua layanan."
                            />
                        ) : (
                            <PickedTable
                                shops={shops}
                                rows={visibleRows}
                                onRemove={removeShop}
                            />
                        )}
                    </>
                )}
            </main>
        </>
    );
}
