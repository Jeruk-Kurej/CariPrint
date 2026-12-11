import { useEffect, useRef, useState } from 'react';
import { EstimateRow } from '@/components/agent/estimate-row';
import { PriceMarksLegend } from '@/components/directory/price-source-badge';
import type { Estimate } from '@/components/agent/estimate-row';
import { EmptyState } from '@/components/directory/empty-state';
import { Pagination } from '@/components/pagination';
import { SegmentedControl } from '@/components/segmented-control';
import { SwitchField } from '@/components/switch-field';
import { ascendingWithMissingLast } from '@/lib/shop-filter';

export type { Estimate };

type EstimateSort = 'price' | 'distance';

const PAGE_SIZE = 10;

/** Total perkiraan selalu di bawah total yang terverifikasi, semurah apa pun. */
function verifiedFirst(compare: (a: Estimate, b: Estimate) => number) {
    return (a: Estimate, b: Estimate) =>
        Number(a.isEstimated) - Number(b.isEstimated) || compare(a, b);
}

const comparators: Record<EstimateSort, (a: Estimate, b: Estimate) => number> =
    {
        price: verifiedFirst(ascendingWithMissingLast((shop) => shop.total)),
        distance: ascendingWithMissingLast((shop) => shop.distanceKm),
    };

/** Termurah di atas dan harganya distabilo. Bisa disaring ke yang masih buka, diurutkan dari yang terdekat, dan dibagi per 10 tempat. */
export function EstimateList({ estimates }: { estimates: Estimate[] }) {
    const [openOnly, setOpenOnly] = useState(false);
    const [sort, setSort] = useState<EstimateSort>('price');
    const [page, setPage] = useState(1);
    const top = useRef<HTMLDivElement>(null);
    const hasDistance = estimates.some((shop) => shop.distanceKm !== null);

    useEffect(() => setPage(1), [estimates]);

    const shown = estimates
        .filter((shop) => !openOnly || shop.openState !== 'closed')
        .sort(comparators[hasDistance ? sort : 'price']);
    const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PAGE_SIZE;

    function goTo(next: number) {
        setPage(next);
        top.current?.scrollIntoView({ block: 'start' });
    }

    return (
        <div ref={top} className="flex scroll-mt-20 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-4">
                <SwitchField
                    label="Masih buka saja"
                    checked={openOnly}
                    onChange={(value) => {
                        setOpenOnly(value);
                        setPage(1);
                    }}
                />
                <SegmentedControl
                    label="Urutkan hasil"
                    value={hasDistance ? sort : 'price'}
                    options={[
                        { value: 'price', label: 'Termurah' },
                        {
                            value: 'distance',
                            label: 'Terdekat',
                            disabled: !hasDistance,
                        },
                    ]}
                    onChange={(value) => {
                        setSort(value);
                        setPage(1);
                    }}
                />
            </div>
            {shown.length === 0 ? (
                <EmptyState
                    title="Tidak ada yang buka sekarang"
                    hint={'Matikan "Masih buka saja" untuk melihat semuanya.'}
                />
            ) : (
                <>
                    <PriceMarksLegend estimateInWords />
                    <ul className="divide-y overflow-hidden paper-card">
                        {shown.slice(start, start + PAGE_SIZE).map((shop) => (
                            <EstimateRow key={shop.slug} shop={shop} />
                        ))}
                    </ul>
                    <Pagination
                        page={currentPage}
                        totalPages={totalPages}
                        onChange={goTo}
                    />
                </>
            )}
        </div>
    );
}
