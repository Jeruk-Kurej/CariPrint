import { Head, Link } from '@inertiajs/react';
import { Fastener } from '@/components/directory/flyer-parts';
import { VerifiedIcon } from '@/components/directory/price-source-badge';
import { Section } from '@/components/info/section';
import { PrintRoom } from '@/components/scenes/print-room';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { index as agentIndex } from '@/routes/agent';
import { index as directoryIndex } from '@/routes/directory';

const steps = [
    'Buka halaman Cari tempat. Izinkan lokasi kalau kamu mau daftar diurutkan dari yang terdekat.',
    'Lihat status buka, harga termurah, dan jarak tiap tempat. Pakai filter Masih buka kalau sedang buru-buru.',
    'Pilih salah satu tempat untuk lihat daftar harga lengkap, jam buka, layanan, dan lokasinya di peta.',
    'Hubungi tempat print lewat tombol WhatsApp. Pesan dan bayarnya langsung di sana.',
];

export default function HowItWorks() {
    return (
        <>
            <Head title="Cara kerja" />
            <main className="flex w-full flex-col gap-10 px-4 py-8 sm:py-12">
                <PageHeader
                    divided
                    title="Cara kerja CariPrint"
                    intro="CariPrint membantu kamu memilih tempat print sebelum berangkat."
                />

                <section className="flex flex-col gap-4">
                    <h2 className="font-display text-2xl font-bold tracking-tight">
                        Dari cari tempat sampai chat WhatsApp
                    </h2>
                    <ol className="grid gap-4 sm:grid-cols-2">
                        {steps.map((step, index) => (
                            <li
                                key={step}
                                className="flex gap-4 rounded-md border bg-card p-4"
                            >
                                <span className="font-display text-2xl leading-7 font-extrabold text-brand tabular-nums">
                                    {index + 1}
                                </span>
                                <span className="text-muted-foreground">
                                    {step}
                                </span>
                            </li>
                        ))}
                    </ol>
                </section>

                <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
                    <Section title="Arti status dan label">
                        <p>
                            <strong className="text-foreground">Buka</strong>,{' '}
                            <strong className="text-foreground">
                                Segera tutup
                            </strong>
                            , dan{' '}
                            <strong className="text-foreground">Tutup</strong>{' '}
                            dihitung dari jam buka yang tercatat dan waktu
                            sekarang di Surabaya. Segera tutup berarti kurang
                            dari 30 menit sebelum tutup.
                        </p>
                        <p>
                            <VerifiedIcon className="mr-1 inline size-4 align-text-bottom" />
                            <strong className="text-foreground">
                                Terverifikasi
                            </strong>{' '}
                            berarti harganya sudah dikonfirmasi langsung ke
                            tempatnya. Tanda{' '}
                            <strong className="font-display text-price-estimated">
                                ≈
                            </strong>{' '}
                            di depan harga berarti{' '}
                            <strong className="text-foreground">
                                Perkiraan
                            </strong>
                            : berarti belum dikonfirmasi, jadi bisa berbeda di
                            lapangan. Tanggal pembaruannya ada di halaman tiap
                            tempat.
                        </p>
                        <p>
                            <strong className="text-foreground">Jarak</strong>{' '}
                            dihitung lewat jalan dari lokasimu ke tempatnya,
                            memakai peta OpenStreetMap. Kalau ada tanda ±,
                            rutenya belum bisa dihitung dan yang tampil jarak
                            garis lurus. Lokasimu hanya dipakai untuk menghitung
                            jarak dan tidak disimpan.
                        </p>
                    </Section>

                    <aside
                        className={`relative flex flex-col gap-3 rounded-sm bg-note-yellow p-5 paper-shadow sm:p-6`}
                    >
                        <Fastener id={1} />
                        <h2 className="font-display text-2xl font-bold tracking-tight">
                            Peran AI di CariPrint
                        </h2>
                        <p className="text-sm text-foreground/85">
                            Asisten cetak hanya membaca kalimatmu dan
                            mengubahnya menjadi spesifikasi: ukuran kertas,
                            jumlah halaman hitam-putih dan warna, jumlah
                            rangkap, dan jilid. Kalau kamu melampirkan PDF,
                            browser-mu mengecek warna tiap halaman, lalu sistem
                            kami (bukan AI) menghitung halaman mana yang perlu
                            diprint warna dan berapa hematnya. Filenya tidak
                            dikirim ke server.
                        </p>
                        <p className="text-sm text-foreground/85">
                            AI tidak pernah menghitung biaya, jarak, atau status
                            buka. Semuanya dihitung dari data tempat dan daftar
                            harga yang tersimpan.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-2">
                            <Button asChild>
                                <Link href={directoryIndex().url}>
                                    Mulai cari tempat
                                </Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link href={agentIndex().url}>
                                    Coba asisten cetak
                                </Link>
                            </Button>
                        </div>
                    </aside>
                </div>

                <PrintRoom className="hidden w-full max-w-6xl self-center lg:block" />
            </main>
        </>
    );
}
