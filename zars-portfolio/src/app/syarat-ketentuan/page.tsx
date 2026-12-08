import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/LegalPage";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = { title: "Syarat & Ketentuan", description: "Syarat dan ketentuan pemesanan produk dan jasa di zars.my.id.", alternates: { canonical: "/syarat-ketentuan" } };

export default async function TermsPage() {
  const profile = await getProfile();
  const email = profile.email ?? "hello@zars.my.id";
  return (
    <LegalPage title="Syarat & Ketentuan" updated="5 Desember 2026" profile={profile}>
      <p>
        Dengan memesan produk atau jasa di zars.my.id, Anda menyetujui ketentuan berikut. Layanan ini dijalankan oleh {profile.displayName} (&quot;kami&quot;). Bila ada perbedaan dengan versi bahasa lain, versi bahasa Indonesia ini yang berlaku.
      </p>

      <h2>1. Pemesanan & harga</h2>
      <ul>
        <li>Semua harga dalam Rupiah dan tercantum di halaman produk atau paket. Biaya transfer antarbank ditanggung pemesan.</li>
        <li>Pesanan dianggap sah setelah pembayaran diterima. Untuk transfer manual, pesanan berstatus lunas setelah kami mengonfirmasi dana masuk.</li>
        <li>Data pemesan (nama, email, WhatsApp) wajib benar karena dipakai untuk konfirmasi dan pengiriman hasil.</li>
      </ul>

      <h2>2. Undangan digital</h2>
      <ul>
        <li>Undangan bisa diisi dan dipratinjau gratis. Draf yang tidak dibayar dihapus otomatis setelah 14 hari.</li>
        <li>Masa aktif dihitung sejak pembayaran: paket Hemat 6 bulan, Terima Beres dan Eksklusif 1 tahun. Masa aktif selamanya tersedia lewat layanan tambahan.</li>
        <li>Foto dan musik undangan dihapus 30 hari setelah masa aktif berakhir.</li>
        <li>Jumlah revisi mengikuti ketentuan masing-masing paket.</li>
        <li>Tautan edit undangan bersifat rahasia. Siapa pun yang memegang tautan itu bisa mengubah isi undangan; jagalah seperti kata sandi.</li>
      </ul>

      <h2>3. Jasa website & desain</h2>
      <ul>
        <li>Pengerjaan dimulai setelah pembayaran diterima dan brief (kebutuhan, teks, foto, logo) lengkap. Estimasi waktu di halaman produk dihitung dalam hari kerja sejak brief lengkap.</li>
        <li>Untuk website sekolah dan lembaga, rincian ruang lingkup, domain, dan masa langganan disepakati tertulis (lewat WhatsApp atau email) sebelum pengerjaan.</li>
        <li>Perubahan di luar ruang lingkup yang disepakati dapat dikenai biaya tambahan.</li>
      </ul>

      <h2>4. Produk digital</h2>
      <ul>
        <li>Produk digital dapat diunduh dari halaman pesanan setelah lunas. Lisensinya untuk pemakaian pribadi atau usaha Anda sendiri, bukan untuk dijual ulang atau dibagikan.</li>
      </ul>

      <h2>5. Pembatalan & pengembalian dana</h2>
      <ul>
        <li>Jasa yang belum mulai dikerjakan dapat dibatalkan dengan pengembalian dana penuh, dikurangi biaya transfer.</li>
        <li>Jasa yang sudah mulai dikerjakan, undangan yang sudah tayang, dan produk digital yang sudah diunduh tidak dapat dikembalikan dananya.</li>
        <li>Bila kami tidak dapat menyelesaikan pekerjaan karena kesalahan kami, dana dikembalikan sesuai bagian pekerjaan yang belum selesai.</li>
        <li>
          Cara dan batas waktu pengajuan diatur di <Link href="/kebijakan-refund">Kebijakan Refund</Link>.
        </li>
      </ul>

      <h2>6. Isi yang Anda kirim</h2>
      <ul>
        <li>Anda bertanggung jawab atas isi yang Anda kirim (teks, foto, musik, logo) dan menjamin berhak memakainya.</li>
        <li>Dilarang memuat isi yang melanggar hukum, SARA, pornografi, penipuan, atau melanggar hak orang lain. Kami berhak menonaktifkan undangan atau menghentikan layanan yang melanggar, tanpa pengembalian dana.</li>
        <li>Kami boleh menampilkan hasil pekerjaan sebagai contoh portofolio, kecuali Anda meminta tidak ditampilkan.</li>
      </ul>

      <h2>7. Batas tanggung jawab</h2>
      <p>
        Kami berusaha menjaga layanan tetap berjalan dan datanya dicadangkan, tetapi tidak menjamin layanan bebas gangguan. Tanggung jawab kami paling besar senilai pembayaran untuk pesanan yang bersangkutan.
      </p>

      <h2>8. Perubahan & hukum yang berlaku</h2>
      <p>
        Ketentuan ini dapat diperbarui sewaktu-waktu; pesanan yang sudah dibayar mengikuti ketentuan saat pembayaran. Ketentuan ini tunduk pada hukum Republik Indonesia. Data pribadi diperlakukan sesuai <Link href="/privasi">Kebijakan Privasi</Link>.
      </p>

      <h2>9. Kontak</h2>
      <p>
        Pertanyaan atau keluhan: <a href={`mailto:${email}`}>{email}</a>
        {profile.whatsapp && <> atau WhatsApp {profile.whatsapp}</>}.
      </p>
    </LegalPage>
  );
}
