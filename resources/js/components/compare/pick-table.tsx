import { Link } from '@inertiajs/react';
import { MessageCircle } from 'lucide-react';
import { PriceCell } from '@/components/compare/price-cell';
import type { CompareShop } from '@/components/compare/compare-table';
import { OpenStatusBadge } from '@/components/directory/open-status-badge';
import { pickDiff, rowDetail, rowKey } from '@/lib/compare';
import type { CompareRow, PickDiff } from '@/lib/compare';
import { formatRupiah, shortAddress } from '@/lib/format';
import { serviceLabel, unitLabel } from '@/lib/labels';
import { whatsappUrl } from '@/lib/whatsapp';
import { show } from '@/routes/directory';

export type PickedShop = CompareShop & { whatsapp: string | null };

function diffText(diff: PickDiff | null, shops: PickedShop[]): string {
    if (diff === null) {
        return '';
    }

    if (diff.kind === 'same') {
        return diff.estimated ? 'Sama (perkiraan)' : 'Harganya sama';
    }

    const amount = formatRupiah(diff.amount);
    const name = shops[diff.index].name;

    return diff.estimated
        ? `${name} ± ${amount} lebih murah (perkiraan)`
        : `${name} ${amount} lebih murah`;
}

/** Ringkasan dua tempat: berapa layanan yang lebih murah di masing-masing. Hanya dari harga terverifikasi. */
function summary(rows: CompareRow[], shops: PickedShop[]): string | null {
    const counts = [0, 0];
    let same = 0;

    for (const row of rows) {
        const diff = pickDiff(row);

        if (diff === null || diff.estimated) {
            continue;
        }

        if (diff.kind === 'same') {
            same += 1;
        } else {
            counts[diff.index] += 1;
        }
    }

    if (counts[0] + counts[1] + same === 0) {
        return null;
    }

    return [
        `${shops[0].name} lebih murah di ${counts[0]} layanan`,
        `${shops[1].name} di ${counts[1]}`,
        same > 0 ? `sama di ${same}` : null,
    ]
        .filter(Boolean)
        .join(', ');
}

/**
 * Dua atau tiga tempat berdampingan: satu baris per layanan, satu kolom per tempat. Untuk dua tempat, selisih tiap layanan ditulis di bawah namanya.
 * Hanya harga terverifikasi yang disebut paling murah. Harga perkiraan diberi label dan selisihnya ikut ditandai.
 */
export function PickTable({
    shops,
    rows,
}: {
    shops: PickedShop[];
    rows: CompareRow[];
}) {
    const twoShops = shops.length === 2;
    const verdict = twoShops ? summary(rows, shops) : null;

    return (
        <div className="flex flex-col gap-3">
            {verdict && (
                <p className="rounded-md bg-note-yellow p-3 text-sm font-medium paper-shadow">
                    {verdict}.
                </p>
            )}
            <div className="overflow-x-auto paper-card">
                <table className="w-full min-w-[30rem] border-collapse text-sm">
                    <thead>
                        <tr className="bg-muted text-left align-top">
                            <th
                                scope="col"
                                className="px-3 py-3 font-medium text-muted-foreground"
                            >
                                Layanan
                            </th>
                            {shops.map((shop) => (
                                <th
                                    key={shop.id}
                                    scope="col"
                                    className="px-3 py-3 font-normal"
                                >
                                    <div className="flex flex-col items-start gap-1.5">
                                        <Link
                                            href={show({ shop: shop.slug }).url}
                                            className="font-display text-base font-bold hover:underline"
                                        >
                                            {shop.name}
                                        </Link>
                                        <span className="line-clamp-2 text-xs text-muted-foreground">
                                            {shortAddress(shop.address)}
                                        </span>
                                        <OpenStatusBadge
                                            state={shop.openState}
                                            size="sm"
                                        />
                                        {shop.whatsapp && (
                                            <a
                                                href={whatsappUrl(
                                                    shop.whatsapp,
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold underline"
                                            >
                                                <MessageCircle
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                                WhatsApp
                                                <span className="sr-only">
                                                    {' '}
                                                    (tab baru)
                                                </span>
                                            </a>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr
                                key={rowKey(row)}
                                className="border-t align-top"
                            >
                                <th
                                    scope="row"
                                    className="px-3 py-2 text-left font-normal"
                                >
                                    <span className="block min-h-11 content-center font-semibold">
                                        {serviceLabel(row.service)}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {[rowDetail(row), unitLabel(row.unit)]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </span>
                                    {twoShops && (
                                        <span className="mt-1 block text-xs font-medium text-foreground">
                                            {diffText(pickDiff(row), shops)}
                                        </span>
                                    )}
                                </th>
                                {shops.map((shop, index) => (
                                    <td
                                        key={shop.id}
                                        className="px-3 py-2 whitespace-nowrap tabular-nums"
                                    >
                                        <PriceCell
                                            price={row.prices[index]}
                                            mark={row.marks[index]}
                                            cheapest={row.cheapest.includes(
                                                index,
                                            )}
                                            source={row.sources[index]}
                                        />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-sm text-muted-foreground">
                Hanya harga terverifikasi yang ditandai paling murah. Harga
                berlabel Perkiraan belum dikonfirmasi ke tempat print dan bisa
                berbeda di lapangan.
            </p>
        </div>
    );
}
