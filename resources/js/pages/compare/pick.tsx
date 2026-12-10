import { Head } from '@inertiajs/react';
import { CompareTabs } from '@/components/compare/compare-tabs';
import { PickTable } from '@/components/compare/pick-table';
import type { PickedShop } from '@/components/compare/pick-table';
import { ShopPicker } from '@/components/compare/shop-picker';
import { EmptyState } from '@/components/directory/empty-state';
import { PageTitle } from '@/components/page-header';
import type { CompareRow } from '@/lib/compare';

type Props = {
    shops: PickedShop[];
    rows: CompareRow[];
    term: string;
    suggestions: { name: string; slug: string; address: string }[];
    maxPicked: number;
};

export default function ComparePick({
    shops,
    rows,
    term,
    suggestions,
    maxPicked,
}: Props) {
    return (
        <>
            <Head title="Bandingkan tempat pilihanmu" />
            <main className="flex w-full flex-col gap-6 px-4 py-8 sm:py-12">
                <header className="flex flex-col gap-3">
                    <PageTitle>Bandingkan harga</PageTitle>
                    <CompareTabs active="pick" />
                    <p className="max-w-2xl text-sm text-muted-foreground">
                        Pilih dua atau tiga tempat yang sedang kamu
                        pertimbangkan, lalu lihat harganya berdampingan. Tempat
                        yang harganya masih perkiraan juga boleh dipilih.
                    </p>
                </header>

                <ShopPicker
                    picked={shops}
                    term={term}
                    suggestions={suggestions}
                    max={maxPicked}
                />

                {shops.length < 2 ? (
                    <EmptyState
                        title="Pilih minimal dua tempat"
                        hint="Cari namanya di kolom di atas, lalu tambahkan ke perbandingan."
                    />
                ) : rows.length === 0 ? (
                    <EmptyState
                        title="Belum ada harga untuk dibandingkan"
                        hint="Tempat yang kamu pilih belum punya daftar harga."
                    />
                ) : (
                    <PickTable shops={shops} rows={rows} />
                )}
            </main>
        </>
    );
}
