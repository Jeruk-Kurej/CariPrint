import { home } from '@/routes';
import { index as agent } from '@/routes/agent';
import { index as compare } from '@/routes/compare';
import { index as directory } from '@/routes/directory';
import { create as contact } from '@/routes/contact';
import { dashboard as adminDashboard } from '@/routes/filament/admin/pages';
import { about, faq, howItWorks, privacy } from '@/routes/info';

export type NavLink = { label: string; href: string };

/** Menu utama di header supaya navigasi di seluruh website selalu sama. */
export const mainNav: NavLink[] = [
    { label: 'Cari tempat', href: directory().url },
    { label: 'Bandingkan harga', href: compare().url },
    { label: 'Asisten cetak', href: agent().url },
    { label: 'Cara kerja', href: howItWorks().url },
];

/** Tautan informasi di footer. */
export const footerNav: NavLink[] = [
    { label: 'Tentang', href: about().url },
    { label: 'Pertanyaan umum', href: faq().url },
    { label: 'Privasi', href: privacy().url },
    { label: 'Hubungi kami', href: contact().url },
];

export const contactUrl = contact().url;

export const homeUrl = home().url;

/** Panel admin Filament. */
export const adminUrl = adminDashboard().url;
