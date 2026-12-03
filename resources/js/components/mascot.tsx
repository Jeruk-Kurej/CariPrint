import { mascotArt } from '@/lib/mascot';
import { cn } from '@/lib/utils';

/** Maskot CariPrint dalam pose santai, pengisi ruang kosong di layar lebar. Hanya hiasan. */
export function Mascot({ className }: { className?: string }) {
    const art = mascotArt.santai;

    return (
        <img
            src={art.src}
            width={art.width}
            height={art.height}
            alt=""
            aria-hidden
            draggable={false}
            className={cn('pointer-events-none h-auto select-none', className)}
        />
    );
}
