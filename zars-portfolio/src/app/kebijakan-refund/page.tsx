import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/LegalPage";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = { title: "Kebijakan Refund", description: "Ketentuan pembatalan dan pengembalian dana (refund) pesanan di zars.my.id.", alternates: { canonical: "/kebijakan-refund" } };

export default async function RefundPage() {
  const profile = await getProfile();
  const email = profile.email ?? "hello@zars.my.id";
  return (
    <LegalPage title="Kebijakan Refund" updated="8 Desember 2026" profile={profile}>
      <p>
        Kebijakan ini menjelaskan kapan pesanan di zars.my.id dapat dibatalkan dan dananya dikembalikan. Kebijakan ini bagian dari <Link href="/syarat-ketentuan">Syarat &amp; Ketentuan</Link>.
      </p>

      <h2>1. Pesanan yang dapat di-refund</h2>
      <ul>
        <li>
          <strong>Jasa yang belum mulai dikerjakan</strong> (website, desain, pengetikan, undangan paket Terima Beres/Eksklusif): refund penuh.
        </li>
        <li>
          <strong>Pembayaran ganda atau kelebihan bayar</strong> untuk pesanan yang sama: kelebihannya dikembalikan penuh.
        </li>
        <li>
          <strong>Pesanan yang tidak dapat kami selesaikan</strong> karena kesalahan kami: dana dikembalikan sesuai bagian pekerjaan yang belum selesai.
        </li>
        <li>
          <strong>Produk digital yang rusak atau tidak sesuai deskripsi</strong> dan tidak dapat kami perbaiki atau ganti dalam 3 hari kerja: refund penuh.
        </li>
      </ul>

      <h2>2. Pesanan yang tidak dapat di-refund</h2>
      <ul>
        <li>Jasa yang sudah mulai dikerjakan, kecuali kami gagal menyelesaikannya.</li>
        <li>Undangan digital yang sudah tayang (aktif setelah pembayaran).</li>
        <li>Produk digital yang sudah diunduh, kecuali rusak atau tidak sesuai deskripsi.</li>
        <li>Layanan yang dihentikan karena melanggar Syarat &amp; Ketentuan, misalnya memuat isi yang melanggar hukum.</li>
        <li>Pembatalan karena berubah pikiran setelah hasil pekerjaan dikirim.</li>
      </ul>

      <h2>3. Cara mengajukan refund</h2>
      <ul>
        <li>
          Kirim permintaan ke <a href={`mailto:${email}`}>{email}</a>
          {profile.whatsapp && <> atau WhatsApp {profile.whatsapp}</>} paling lambat 7 hari sejak pembayaran.
        </li>
        <li>Sertakan kode pesanan, nama pemesan, alasan refund, dan bukti pembayaran.</li>
        <li>Kami meninjau dan menjawab dalam 2 hari kerja.</li>
      </ul>

      <h2>4. Proses pengembalian dana</h2>
      <ul>
        <li>Refund yang disetujui diproses paling lambat 7 hari kerja sejak persetujuan.</li>
        <li>
          Dana dikembalikan ke metode pembayaran asal bila memungkinkan, atau ditransfer ke rekening bank/e-wallet atas nama pemesan. Waktu dana diterima dapat bergantung pada bank, e-wallet, atau
          penyedia pembayaran.
        </li>
        <li>Biaya transfer antarbank, bila ada, ditanggung pemesan, kecuali refund terjadi karena kesalahan kami.</li>
        <li>Setelah refund selesai, pesanan dibatalkan dan akses ke hasil pekerjaan, undangan, atau unduhan dihentikan.</li>
      </ul>

      <h2>5. Pertanyaan</h2>
      <p>
        Hubungi kami lewat halaman <Link href="/kontak">Kontak</Link>.
      </p>
    </LegalPage>
  );
}
