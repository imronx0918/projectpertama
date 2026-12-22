import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = { title: "Kebijakan Privasi", description: "Data apa yang dikumpulkan zars.my.id, untuk apa, dan hak Anda.", alternates: { canonical: "/privasi" } };

export default async function PrivacyPage() {
  const profile = await getProfile();
  const email = profile.email ?? "hello@zars.my.id";
  return (
    <LegalPage title="Kebijakan Privasi" updated="5 Desember 2026" profile={profile}>
      <p>
        Halaman ini menjelaskan data pribadi yang dikumpulkan zars.my.id, cara memakainya, dan hak Anda sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. Pengendali data adalah {profile.displayName}.
      </p>

      <h2>1. Data yang kami kumpulkan</h2>
      <ul>
        <li><strong>Form kontak:</strong> nama, email, dan isi pesan.</li>
        <li><strong>Pesanan:</strong> nama, email, nomor WhatsApp, rincian pesanan, dan status pembayaran.</li>
        <li><strong>Akun (masuk dengan Google, opsional):</strong> nama, alamat email, dan foto profil dari akun Google Anda, serta ID akun Google untuk mengenali Anda saat masuk lagi. Kami tidak menerima kata sandi Google Anda.</li>
        <li><strong>Brief jasa:</strong> teks dan berkas yang Anda unggah untuk pengerjaan.</li>
        <li><strong>Undangan digital:</strong> isi yang Anda masukkan (nama mempelai dan keluarga, tanggal, lokasi acara, foto, musik).</li>
        <li><strong>Tamu undangan:</strong> nama, konfirmasi kehadiran, jumlah tamu, dan ucapan yang dikirim tamu.</li>
        <li><strong>Data teknis:</strong> alamat IP dipakai sementara di memori server untuk membatasi percobaan berulang (mis. login dan form), tidak disimpan ke basis data.</li>
      </ul>

      <h2>2. Untuk apa data dipakai</h2>
      <ul>
        <li>Memproses pesanan, mengonfirmasi pembayaran, dan mengirim hasil pekerjaan.</li>
        <li>Menghubungi Anda terkait pesanan atau pertanyaan yang Anda kirim.</li>
        <li>Menyimpan pesanan Anda di akun, termasuk pesanan sebelumnya yang memakai email yang sama dengan email Google Anda.</li>
        <li>Menampilkan undangan kepada tamu yang Anda bagikan tautannya.</li>
        <li>Menjaga keamanan situs dari penyalahgunaan.</li>
      </ul>
      <p>Kami tidak menjual data Anda dan tidak memakainya untuk iklan.</p>

      <h2>3. Cookie & penyimpanan di peramban</h2>
      <ul>
        <li><strong>Bahasa:</strong> cookie <code>lang</code> menyimpan pilihan bahasa selama 1 tahun.</li>
        <li><strong>Keranjang:</strong> isi keranjang disimpan di penyimpanan lokal peramban Anda, tidak dikirim ke server sebelum checkout.</li>
        <li><strong>Akun:</strong> cookie <code>zars_customer</code> menjaga Anda tetap masuk selama 30 hari; terhapus saat Anda keluar. Cookie <code>zars_oauth</code> berumur 10 menit dipakai hanya selama proses masuk dengan Google.</li>
        <li><strong>Admin:</strong> cookie sesi hanya untuk pengelola situs yang masuk ke panel admin.</li>
      </ul>
      <p>Kami tidak memakai cookie pelacak atau analitik pihak ketiga.</p>

      <h2>4. Pihak ketiga</h2>
      <ul>
        <li><strong>Cloudflare:</strong> jaringan pengiriman dan pengamanan situs; lalu lintas situs melewati layanan ini.</li>
        <li><strong>DOKU atau iPaymu:</strong> bila Anda membayar secara daring, data pembayaran diproses oleh penyedia pembayaran tersebut; kami tidak menyimpan data kartu atau rekening.</li>
        <li><strong>YouTube (mode privasi) & Google Maps:</strong> dimuat hanya pada undangan atau demo yang memakai video atau peta.</li>
        <li><strong>Google:</strong> bila Anda memilih masuk dengan Google, proses masuk berlangsung di halaman Google. Cadangan harian data situs juga disimpan di Google Drive milik pengelola.</li>
        <li><strong>WhatsApp:</strong> bila Anda menekan tombol WhatsApp, percakapan berlangsung di aplikasi WhatsApp.</li>
      </ul>

      <h2>5. Penyimpanan & lama penyimpanan</h2>
      <ul>
        <li>Data disimpan di server kami di Indonesia dan dicadangkan setiap hari ke penyimpanan terpisah.</li>
        <li>Draf undangan yang tidak dibayar dihapus setelah 14 hari; foto dan musik undangan dihapus 30 hari setelah masa aktif berakhir.</li>
        <li>Data pesanan disimpan sebagai catatan transaksi selama diperlukan untuk pembukuan dan layanan purna jual.</li>
        <li>Pesan dari form kontak disimpan sampai tidak lagi diperlukan untuk menindaklanjuti pertanyaan Anda.</li>
        <li>Akun dapat Anda hapus sendiri kapan saja di halaman Akun; pesanan tetap tersimpan sebagai catatan transaksi tetapi tidak lagi terhubung ke akun.</li>
      </ul>

      <h2>6. Hak Anda</h2>
      <p>
        Anda berhak meminta salinan data Anda, memperbaikinya, menghapusnya, atau menarik persetujuan. Tamu undangan yang ingin ucapannya dihapus dapat menghubungi pemilik undangan atau kami. Kirim permintaan ke{" "}
        <a href={`mailto:${email}`}>{email}</a>; kami tanggapi paling lambat 3 × 24 jam pada hari kerja.
      </p>

      <h2>7. Keamanan</h2>
      <p>
        Situs memakai HTTPS, tautan edit undangan dan halaman pesanan memakai kode acak yang tidak mudah ditebak, dan akses admin dibatasi. Tidak ada sistem yang sepenuhnya aman; bila terjadi kebocoran data, kami akan memberi tahu pihak yang terdampak sesuai ketentuan undang-undang.
      </p>

      <h2>8. Perubahan</h2>
      <p>Kebijakan ini dapat diperbarui; tanggal di atas menunjukkan versi terbaru.</p>
    </LegalPage>
  );
}
