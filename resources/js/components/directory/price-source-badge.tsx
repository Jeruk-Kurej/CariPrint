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

/**
 * Tanda harga perkiraan: satu simbol kecil di depan angka, bukan tulisan yang diulang di tiap harga.
 * Artinya dijelaskan sekali saja oleh `PriceMarksLegend` di dekat daftarnya.
 */
export function EstimateMark() {
    return (
        <span
            title="Harga perkiraan"
            className="font-display font-bold text-price-estimated"
        >
            <span aria-hidden>≈</span>
            <span className="sr-only">Perkiraan</span>
        </span>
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
 * `inline` menaruh tulisan Perkiraan sebaris di kanan angka, untuk harga besar di kepala halaman yang tidak boleh
 * terdorong naik oleh tulisan di bawahnya. `hideEstimated` menyembunyikan tulisan Perkiraan, dipakai kalau
 * keterangannya sudah ditulis sekali untuk semua harga.
 */
export function SourcedPrice({
    source,
    keepColumn = false,
    inline = false,
    hideEstimated = false,
    children,
}: {
    source: ShopPrice['source'];
    keepColumn?: boolean;
    inline?: boolean;
    hideEstimated?: boolean;
    children: ReactNode;
}) {
    const verified = source === 'verified';

    if (hideEstimated && !verified) {
        return (
            <span className="flex items-center justify-end">{children}</span>
        );
    }

    if (inline) {
        return (
            <span className="inline-flex items-center gap-2">
                {children}
                <PriceSourceBadge source={source} />
            </span>
        );
    }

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

/** Arti tanda harga, ditulis sekali di atas daftar supaya tiap harga cukup memakai simbolnya. */
export function PriceMarksLegend({
    className,
    estimateInWords = false,
}: {
    className?: string;
    /** Kartu menulis "Perkiraan" dengan kata-kata, jadi legenda tidak perlu menjelaskan simbol ≈. */
    estimateInWords?: boolean;
}) {
    return (
        <p
            className={cn(
                'flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground',
                className,
            )}
        >
            <span className="inline-flex items-center gap-1">
                {estimateInWords ? (
                    <span className="font-medium text-foreground">
                        Perkiraan
                    </span>
                ) : (
                    <span
                        aria-hidden
                        className="font-display text-sm font-bold text-price-estimated"
                    >
                        ≈
                    </span>
                )}
                {estimateInWords ? '= ' : ''}
                {estimateInWords ? 'belum' : 'Perkiraan, belum'} dikonfirmasi ke
                tempatnya
            </span>
            <span className="inline-flex items-center gap-1">
                <VerifiedIcon className="size-4" />
                Terverifikasi
            </span>
        </p>
    );
}
