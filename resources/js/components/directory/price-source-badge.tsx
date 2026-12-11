import { BadgeCheck } from 'lucide-react';
import type { ReactNode } from 'react';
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

/**
 * Harga beserta asalnya: ≈ di depan angka untuk perkiraan, centang di belakangnya untuk yang terverifikasi.
 * `keepColumn` menyisakan tempat centang supaya angka di daftar tetap lurus.
 * `estimateMark={false}` menghilangkan ≈ kalau status perkiraan sudah ditulis dengan kata-kata di dekatnya.
 */
export function SourcedPrice({
    source,
    keepColumn = false,
    estimateMark = true,
    children,
}: {
    source: ShopPrice['source'];
    keepColumn?: boolean;
    estimateMark?: boolean;
    children: ReactNode;
}) {
    const verified = source === 'verified';

    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-1',
                keepColumn && !verified && 'pr-6.5',
            )}
        >
            {!verified && estimateMark && <EstimateMark />}
            {children}
            {verified && (
                <span title="Harga terverifikasi" className="inline-flex">
                    <VerifiedIcon />
                    <span className="sr-only">Terverifikasi</span>
                </span>
            )}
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
