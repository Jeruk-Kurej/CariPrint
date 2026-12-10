import { SourcedPrice } from '@/components/directory/price-source-badge';
import { formatRupiah } from '@/lib/format';
import { colorLabel, serviceLabel, unitLabel } from '@/lib/labels';
import type { ShopPrice } from '@/types/shop';

function details(item: ShopPrice): string {
    return [
        item.paperSize?.toUpperCase(),
        item.colorMode && colorLabel(item.colorMode),
    ]
        .filter(Boolean)
        .join(' · ');
}

/** True kalau tidak ada satu pun harga di daftar yang terverifikasi, jadi semuanya cukup diberi keterangan sekali. */
export function allEstimated(prices: ShopPrice[]): boolean {
    return (
        prices.length > 0 && prices.every((item) => item.source === 'estimated')
    );
}

export function PriceTable({ prices }: { prices: ShopPrice[] }) {
    if (prices.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                Harga belum tersedia.
            </p>
        );
    }

    const hideEstimated = allEstimated(prices);

    return (
        <div className="overflow-x-auto paper-card">
            <table className="w-full text-sm">
                <thead className="bg-muted text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-3 py-2 font-medium">Layanan</th>
                        <th
                            className={`py-2 pl-3 text-right font-medium ${hideEstimated ? 'pr-3' : 'pr-9.5'}`}
                        >
                            Harga
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {prices.map((item, index) => (
                        <tr key={index} className="border-t">
                            <td className="px-3 py-2">
                                <div className="font-medium">
                                    {serviceLabel(item.service)}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {details(item) && (
                                        <span className="block sm:inline">
                                            {details(item)}
                                            <span className="hidden sm:inline">
                                                {' · '}
                                            </span>
                                        </span>
                                    )}
                                    {unitLabel(item.unit)}
                                </div>
                            </td>
                            <td className="px-3 py-2 text-right">
                                <SourcedPrice
                                    source={item.source}
                                    keepColumn={!hideEstimated}
                                    hideEstimated={hideEstimated}
                                >
                                    <span className="font-display text-base font-bold whitespace-nowrap tabular-nums">
                                        {item.startsFrom && (
                                            <span className="mr-1 text-xs font-normal text-muted-foreground">
                                                mulai
                                            </span>
                                        )}
                                        {formatRupiah(item.price)}
                                    </span>
                                </SourcedPrice>
                                {item.note && (
                                    <p
                                        className={`text-xs text-muted-foreground ${hideEstimated ? '' : 'pr-6.5'}`}
                                    >
                                        {item.note}
                                    </p>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
