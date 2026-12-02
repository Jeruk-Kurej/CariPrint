import { PriceSourceBadge } from '@/components/directory/price-source-badge';
import { formatRupiah } from '@/lib/format';
import { colorLabel, serviceLabel, unitLabel } from '@/lib/labels';
import type { ShopPrice } from '@/types/shop';

export function PriceTable({ prices }: { prices: ShopPrice[] }) {
    if (prices.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                Harga belum tersedia.
            </p>
        );
    }

    return (
        <div className="overflow-x-auto paper-card">
            <table className="w-full text-sm">
                <thead className="bg-muted text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-3 py-2 font-medium">Layanan</th>
                        <th className="px-3 py-2 text-right font-medium">
                            Harga
                        </th>
                        <th className="px-3 py-2 font-medium">Sumber</th>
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
                                    {[
                                        item.paperSize?.toUpperCase(),
                                        item.colorMode &&
                                            colorLabel(item.colorMode),
                                        unitLabel(item.unit),
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </div>
                            </td>
                            <td className="px-3 py-2 text-right font-display text-base font-bold tabular-nums">
                                {item.startsFrom && (
                                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                                        mulai
                                    </span>
                                )}
                                {formatRupiah(item.price)}
                                {item.note && (
                                    <p className="font-sans text-xs font-normal text-muted-foreground">
                                        {item.note}
                                    </p>
                                )}
                            </td>
                            <td className="px-3 py-2">
                                <PriceSourceBadge source={item.source} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
