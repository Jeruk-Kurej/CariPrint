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
                        <th className="py-2 pr-9.5 pl-3 text-right font-medium">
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
                                <SourcedPrice source={item.source} keepColumn>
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
                                    <p className="pr-6.5 text-xs text-muted-foreground">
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
