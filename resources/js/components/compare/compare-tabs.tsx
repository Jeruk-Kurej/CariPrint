import { Link } from '@inertiajs/react';
import { index, pick } from '@/routes/compare';

const tabs = [
    { id: 'table', label: 'Tabel semua tempat', href: () => index().url },
    { id: 'pick', label: 'Bandingkan pilihanmu', href: () => pick().url },
] as const;

/** Dua cara membandingkan di halaman yang sama: tabel semua tempat (utama) dan memilih sendiri dua atau tiga tempat. */
export function CompareTabs({ active }: { active: 'table' | 'pick' }) {
    return (
        <nav
            aria-label="Cara membandingkan harga"
            className="flex w-fit max-w-full flex-wrap gap-1 rounded-full bg-muted p-1"
        >
            {tabs.map((tab) => (
                <Link
                    key={tab.id}
                    href={tab.href()}
                    aria-current={active === tab.id ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${
                        active === tab.id
                            ? 'bg-card text-foreground shadow-sm ring-1 ring-foreground/15'
                            : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    {tab.label}
                </Link>
            ))}
        </nav>
    );
}
