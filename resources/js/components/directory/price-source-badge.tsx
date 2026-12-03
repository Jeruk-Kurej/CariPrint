import { BadgeCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ShopPrice } from '@/types/shop';

/** Centang bersegel seperti akun terverifikasi di media sosial. */
export function VerifiedIcon({ className }: { className?: string }) {
    return (
        <BadgeCheck
            aria-hidden
            className={cn(
                'size-5 shrink-0 fill-status-open text-card',
                className,
            )}
        />
    );
}

/** Tells the visitor whether a price came from our survey or is only an estimate. */
export function PriceSourceBadge({ source }: { source: ShopPrice['source'] }) {
    if (source === 'verified') {
        return (
            <span title="Harga terverifikasi" className="inline-flex">
                <VerifiedIcon />
                <span className="sr-only">Terverifikasi</span>
            </span>
        );
    }

    return (
        <Badge variant="outline" className="bg-card text-price-estimated">
            Perkiraan
        </Badge>
    );
}

/**
 * Harga beserta asalnya: centang menempel di kanan angka, sedangkan tulisan Perkiraan ada di bawahnya.
 * `keepColumn` menyisakan tempat centang supaya angka di daftar tetap lurus.
 */
export function SourcedPrice({
    source,
    keepColumn = false,
    children,
}: {
    source: ShopPrice['source'];
    keepColumn?: boolean;
    children: ReactNode;
}) {
    const verified = source === 'verified';

    return (
        <span className="inline-flex shrink-0 flex-col items-end gap-1">
            <span
                className={`flex items-center gap-1.5 ${keepColumn && !verified ? 'pr-6.5' : ''}`}
            >
                {children}
                {verified && <PriceSourceBadge source={source} />}
            </span>
            {!verified && <PriceSourceBadge source={source} />}
        </span>
    );
}
