import { Head } from '@inertiajs/react';
import { FaqItem } from '@/components/info/faq-item';
import { PageHeader } from '@/components/page-header';

const questions: { question: string; answer: string }[] = [
    {
        question: 'Bisa pesan atau bayar lewat CariPrint?',
        answer: 'Tidak bisa. CariPrint cuma menampilkan informasi tempat print. Kamu pesan dan bayar langsung di tempat print, biasanya lewat WhatsApp.',
    },
    {
        question: 'Apakah CariPrint menyimpan lokasiku?',
        answer: 'Tidak. Lokasimu hanya dipakai saat itu juga untuk menghitung jarak ke tiap tempat, dan tidak disimpan maupun dicatat.',
    },
    {
        question: 'Apa arti centang hijau dan tanda ≈ di depan harga?',
        answer: 'Centang hijau berarti harganya terverifikasi, yaitu sudah dikonfirmasi langsung ke tempat print oleh tim CariPrint. Tanda ≈ berarti harganya perkiraan: belum dikonfirmasi, jadi bisa berbeda saat kamu cek langsung. Tanggal pembaruannya ada di halaman tiap tempat.',
    },
    {
        question: 'Bagaimana status Buka dan Tutup ditentukan?',
        answer: 'Dihitung dari jam buka tiap tempat dan waktu sekarang di Surabaya. Kalau ada tempat yang libur mendadak, datanya bisa belum berubah, jadi hubungi dulu lewat WhatsApp.',
    },
    {
        question: 'Jarak yang ditampilkan itu jarak tempuh di jalan?',
        answer: 'Ya, untuk tempat-tempat terdekat jaraknya dihitung lewat jalan dengan peta OpenStreetMap. Kalau ada tanda ± di depannya, rutenya belum bisa dihitung, jadi yang tampil jarak garis lurus dan jalan sebenarnya bisa lebih jauh.',
    },
    {
        question: 'Apakah AI yang menentukan harga?',
        answer: 'Tidak. AI hanya mengubah permintaanmu jadi spesifikasi cetak. Biayanya selalu dihitung dari daftar harga tiap tempat.',
    },
    {
        question: 'Dari mana data tempatnya?',
        answer: 'Lokasi, alamat, nomor telepon, dan jam buka berasal dari Google Maps. Harganya masih perkiraan sampai tim CariPrint mengonfirmasinya langsung ke tempat print.',
    },
    {
        question: 'CariPrint gratis atau berbayar?',
        answer: 'Gratis. Semua fitur bisa dipakai tanpa biaya.',
    },
];

export default function Faq() {
    return (
        <>
            <Head title="Pertanyaan umum" />
            <main className="flex w-full flex-col gap-8 px-4 py-8 sm:py-12">
                <PageHeader title="Pertanyaan umum" />
                <div className="max-w-3xl border-t">
                    {questions.map((item) => (
                        <FaqItem key={item.question} question={item.question}>
                            <p>{item.answer}</p>
                        </FaqItem>
                    ))}
                </div>
            </main>
        </>
    );
}
