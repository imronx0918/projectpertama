import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LegalPage } from "@/components/legal/LegalPage";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = { title: "FAQ", description: "Pertanyaan yang sering diajukan seputar pemesanan, pembayaran, dan layanan zars.my.id.", alternates: { canonical: "/faq" } };

const QA: { q: string; a: ReactNode }[] = [
  { q: "Apa saja yang dijual di zars.my.id?", a: "Undangan pernikahan digital, jasa pembuatan website (termasuk website sekolah dan lembaga), desain, jasa pengetikan dan editing dokumen, template editing, serta produk digital." },
  { q: "Bagaimana cara memesan?", a: <>Pilih produk di <Link href="/shop">Toko</Link>, masukkan ke keranjang, isi nama, email, dan nomor WhatsApp, lalu lakukan pembayaran. Setelah memesan Anda mendapat kode pesanan untuk memantau status.</> },
  { q: "Metode pembayaran apa yang tersedia?", a: "Pembayaran online diproses oleh penyedia pembayaran resmi, antara lain lewat QRIS dan Virtual Account bank. Metode yang aktif ditampilkan di halaman pembayaran. Semua harga dalam Rupiah." },
  { q: "Kapan pesanan saya diproses?", a: "Setelah pembayaran diterima. Untuk jasa, pengerjaan dimulai setelah pembayaran dan brief (teks, foto, logo, kebutuhan) lengkap. Estimasi waktu di halaman produk dihitung dalam hari kerja sejak brief lengkap." },
  { q: "Bagaimana cara mengecek status pesanan?", a: "Buka tautan pesanan yang dikirim setelah memesan, atau masuk dengan akun Google lalu buka menu Akun untuk melihat semua pesanan Anda." },
  { q: "Apakah undangan digital bisa dicoba dulu?", a: "Bisa. Undangan dapat diisi dan dipratinjau gratis. Draf yang tidak dibayar dihapus otomatis setelah 14 hari." },
  { q: "Berapa lama undangan aktif?", a: "Dihitung sejak pembayaran: paket Hemat 6 bulan, Terima Beres dan Eksklusif 1 tahun. Masa aktif selamanya tersedia lewat layanan tambahan." },
  { q: "Bisakah minta revisi?", a: "Bisa, sesuai jumlah revisi pada paket yang dipilih. Perubahan di luar ruang lingkup yang disepakati dapat dikenai biaya tambahan." },
  { q: "Bagaimana produk digital dikirim?", a: "Produk digital dapat diunduh dari halaman pesanan segera setelah pembayaran lunas." },
  { q: "Apakah bisa refund?", a: <>Bisa untuk kondisi tertentu, misalnya jasa yang belum mulai dikerjakan atau pembayaran ganda. Rinciannya ada di <Link href="/kebijakan-refund">Kebijakan Refund</Link>.</> },
  { q: "Apakah data saya aman?", a: <>Data Anda hanya dipakai untuk memproses pesanan dan tidak dijual ke pihak lain. Lihat <Link href="/privasi">Kebijakan Privasi</Link>.</> },
  { q: "Bagaimana menghubungi zars.my.id?", a: <>Lewat email atau WhatsApp yang tercantum di halaman <Link href="/kontak">Kontak</Link>. Sertakan kode pesanan bila bertanya soal pesanan.</> },
];

export default async function FaqPage() {
  const profile = await getProfile();
  return (
    <LegalPage title="FAQ" updated="8 Desember 2026" profile={profile}>
      <p>Pertanyaan yang sering diajukan. Belum menemukan jawabannya? Hubungi kami lewat halaman <Link href="/kontak">Kontak</Link>.</p>
      {QA.map(({ q, a }) => (
        <section key={q}>
          <h2>{q}</h2>
          <p>{a}</p>
        </section>
      ))}
    </LegalPage>
  );
}
