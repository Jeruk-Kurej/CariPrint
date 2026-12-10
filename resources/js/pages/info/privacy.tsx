import { Head, Link } from '@inertiajs/react';
import { Section } from '@/components/info/section';
import { PageHeader } from '@/components/page-header';
import { contactUrl } from '@/lib/navigation';

/** Kebijakan privasi. Isinya harus selalu cocok dengan data yang benar-benar diproses aplikasi. */
export default function Privacy() {
    return (
        <>
            <Head title="Kebijakan privasi" />
            <main className="flex w-full flex-col gap-10 px-4 py-8 sm:py-12">
                <PageHeader
                    divided
                    title="Kebijakan privasi"
                    intro="CariPrint tidak menjual datamu dan tidak menyimpan lokasimu. Berikut data yang kami proses, tujuannya, dan siapa saja yang bisa melihatnya."
                />

                <Section title="Data yang kami simpan">
                    <p>
                        Kalau kamu masuk dengan Google, kami menyimpan nama,
                        alamat email, dan ID akun Google-mu. Datanya dipakai
                        untuk mengenali akunmu dan mengabari usulan tempat yang
                        kamu kirim. Kami tidak menerima password Google-mu dan
                        tidak membaca Gmail, kontak, atau data Google lain.
                    </p>
                    <p>
                        Kalau kamu mengusulkan tempat, kami menyimpan nama
                        tempat, alamat, link Google Maps, catatan yang kamu
                        tulis, dan emailmu. Hanya admin CariPrint yang
                        melihatnya, dan usulan itu tidak tampil di website
                        sebelum admin menambahkannya.
                    </p>
                    <p>
                        Agar kamu tetap masuk, sistem menyimpan sesi sementara,
                        termasuk alamat IP dan jenis browser. Sistem pembatas
                        spam dan kuota juga memakai alamat IP untuk sementara
                        waktu.
                    </p>
                </Section>

                <Section title="Lokasimu">
                    <p>
                        Browser meminta izinmu sebelum membagikan lokasi.
                        Koordinatnya dikirim ke server hanya untuk menghitung
                        jarak ke tempat print saat itu juga. Untuk jarak lewat
                        jalan, server meneruskan koordinat itu sekali ke layanan
                        rute OSRM (OpenStreetMap). Di CariPrint koordinatnya{' '}
                        <strong className="text-foreground">
                            tidak disimpan atau dicatat
                        </strong>
                        . Kalau kamu menolak, CariPrint tetap bisa dipakai dan
                        daftar tempat diurutkan berdasarkan nama.
                    </p>
                </Section>

                <Section title="Asisten cetak">
                    <p>
                        Kalimat yang kamu tulis dikirim ke Google Gemini supaya
                        diubah menjadi spesifikasi cetak. Jangan menulis data
                        pribadi di kolom itu.
                    </p>
                    <p>
                        File PDF yang kamu lampirkan dibaca di browsermu dan{' '}
                        <strong className="text-foreground">
                            tidak dikirim ke server
                        </strong>
                        . Server hanya menerima jumlah halaman dan persentase
                        warna tiap halaman—isi filenya tidak pernah dikirim.
                    </p>
                    <p>
                        Riwayat permintaanmu disimpan di browsermu sendiri,
                        bukan di server, terpisah untuk tiap akun, dan bisa
                        dihapus kapan saja dari halaman Akunku.
                    </p>
                    <p>
                        Tempat yang kamu pilih untuk dibandingkan juga hanya
                        disimpan di browsermu.
                    </p>
                </Section>

                <Section title="Pencarian tempat">
                    <p>
                        Teks di kotak pencarian ikut muncul di URL halaman, jadi
                        jangan tulis data pribadi di situ.
                    </p>
                </Section>

                <Section title="Laporan data salah">
                    <p>
                        Kalau kamu melaporkan data tempat yang keliru, kami
                        menyimpan nama tempatnya, jenis masalah, pesanmu, dan
                        akunmu. Hanya admin CariPrint yang melihatnya, dan kamu
                        bisa melihat hasilnya di halaman Akunku.
                    </p>
                </Section>

                <Section title="Email">
                    <p>
                        Kami mengirim email tanda terima saat usulanmu masuk dan
                        email hasil saat admin menerima atau menolaknya. Isinya
                        hanya tentang usulanmu. Untuk laporan data salah,
                        notifikasi email hanya dikirim ke admin, bukan ke kamu.
                    </p>
                </Section>

                <Section title="Siapa yang memproses datamu">
                    <p>
                        Data tidak dijual dan tidak dipakai untuk iklan. Pihak
                        lain yang ikut memproses hanya Google (untuk login dan
                        Asisten Cetak), layanan pengiriman email, dan server
                        tempat CariPrint berjalan.
                    </p>
                </Section>

                <Section title="Menghapus datamu">
                    <p>
                        Kamu bisa menghapus akun dan usulan tempatmu kapan saja
                        lewat halaman Akunku. Datanya langsung terhapus permanen
                        dan tidak bisa dikembalikan.
                    </p>
                    <p>
                        Kalau ada kendala, tulis lewat{' '}
                        <Link
                            href={contactUrl}
                            className="font-medium text-primary underline underline-offset-2"
                        >
                            formulir Hubungi kami
                        </Link>
                        . Kami akan membalas lewat email.
                    </p>
                </Section>

                <Section title="Pesan lewat Hubungi kami">
                    <p>
                        Kalau kamu menulis lewat formulir Hubungi kami, kami
                        menyimpan emailmu, jenis pesan, dan isi pesanmu. Hanya
                        admin CariPrint yang melihatnya, dan pesan dari emailmu
                        ikut terhapus saat kamu menghapus akun.
                    </p>
                </Section>

                <p className="text-sm text-muted-foreground">
                    Terakhir diperbarui 27 November 2026.
                </p>
            </main>
        </>
    );
}
