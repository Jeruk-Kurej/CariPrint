import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { CompareTable } from '@/components/compare/compare-table';
import type { CompareShop } from '@/components/compare/compare-table';
import { ComparePicksBar } from '@/components/compare/compare-picks-bar';
import { EmptyState } from '@/components/directory/empty-state';
import { PageTitle } from '@/components/page-header';
import { SearchField } from '@/components/search-field';
import { ChipRow } from '@/components/chip-row';
import { FilterChip } from '@/components/filter-chip';
import { SwitchField } from '@/components/switch-field';
import { compareTabs, tabOf } from '@/lib/compare';
import type { CompareRow, CompareTab } from '@/lib/compare';
import { matchesShopQuery } from '@/lib/shop-search';
import { index as directory } from '@/routes/directory';

type Props = {
    shops: CompareShop[];
    rows: CompareRow[];
    withoutVerifiedPrices: number;
};

export default function CompareIndex({
    shops,
    rows,
    withoutVerifiedPrices,
}: Props) {
    const tabs = compareTabs.filter(
        (tab) => tab.id === 'all' || rows.some((row) => tabOf(row) === tab.id),
    );
    const [chosenTab, setTab] = useState<CompareTab | null>(null);
    const activeTab = chosenTab ?? tabs[1]?.id ?? tabs[0]?.id;
    const [onlyOpen, setOnlyOpen] = useState(false);
    const [query, setQuery] = useState('');

    const visibleRows =
        activeTab === 'all'
            ? rows
            : rows.filter((row) => tabOf(row) === activeTab);
    const visibleShopIndices = shops
        .map((shop, index) => ({ shop, index }))
        .filter(({ index }) =>
            visibleRows.some((row) => row.prices[index] !== null),
        )
        .filter(({ shop }) => !onlyOpen || shop.openState !== 'closed')
        .filter(({ shop }) => matchesShopQuery(shop, query))
        .map(({ index }) => index);

    return (
        <>
            <Head title="Bandingkan harga" />
            <main className="flex w-full flex-col gap-6 px-4 py-8 sm:py-12">
                <header className="flex flex-col gap-2">
                    <PageTitle>Bandingkan harga</PageTitle>
                    {withoutVerifiedPrices > 0 && (
                        <p className="max-w-2xl text-sm text-muted-foreground">
                            {withoutVerifiedPrices} tempat lain belum punya
                            harga terverifikasi. Lihat di{' '}
                            <Link
                                href={directory().url}
                                className="-my-3 inline-block py-3 font-medium text-foreground underline"
                            >
                                Cari tempat
                            </Link>
                            .
                        </p>
                    )}
                </header>

                {rows.length === 0 ? (
                    <EmptyState
                        title="Belum ada harga untuk dibandingkan"
                        hint="Tim survei masih menyiapkan datanya."
                    />
                ) : (
                    <>
                        <section
                            aria-label="Filter perbandingan harga"
                            className="flex flex-col gap-3 paper-card p-4"
                        >
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                <SearchField
                                    value={query}
                                    onChange={setQuery}
                                />
                                <SwitchField
                                    label="Masih buka saja"
                                    checked={onlyOpen}
                                    onChange={setOnlyOpen}
                                />
                            </div>

                            <div className="border-t pt-3">
                                <ChipRow label="Layanan">
                                    {tabs.map((tab) => (
                                        <FilterChip
                                            key={tab.id}
                                            active={activeTab === tab.id}
                                            onClick={() => setTab(tab.id)}
                                        >
                                            {tab.label}
                                        </FilterChip>
                                    ))}
                                </ChipRow>
                            </div>
                        </section>

                        <ComparePicksBar />
                        {visibleShopIndices.length === 0 ||
                        visibleRows.length === 0 ? (
                            <EmptyState
                                title="Tidak ada yang cocok dengan filter ini"
                                hint="Coba matikan filter atau pilih layanan lain."
                            />
                        ) : (
                            <CompareTable
                                shops={shops}
                                shopIndices={visibleShopIndices}
                                rows={visibleRows}
                            />
                        )}
                    </>
                )}
            </main>
        </>
    );
}
