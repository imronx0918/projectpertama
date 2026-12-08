import { defaultContent, type InvitationContent } from "../../content";
import { TEMPLATE_THEMES } from "../../template-keys";

/** Data contoh rekaan untuk /u/demo-zamrud (bukan pasangan sungguhan). */
export function zamrudDemo(): InvitationContent {
  const c = defaultContent();
  c.tema = { ...TEMPLATE_THEMES.zamrud };
  c.pria = { panggilan: "Fikri", lengkap: "Muhammad Fikri Ramadhan", keterangan: "Putra pertama dari", ayah: "Bapak Contoh", ibu: "Ibu Contoh" };
  c.wanita = { panggilan: "Salma", lengkap: "Salma Nur Azizah", keterangan: "Putri ketiga dari", ayah: "Bapak Teladan", ibu: "Ibu Teladan" };
  c.acara = [
    { nama: "Akad Nikah", tanggal: "2027-08-21", mulai: "08:00", selesai: "09:30", zona: "WIB", tempat: "Masjid Contoh", alamat: "Jl. Contoh No. 1, Kota Contoh", maps: "" },
    { nama: "Walimatul 'Ursy", tanggal: "2027-08-21", mulai: "11:00", selesai: "14:00", zona: "WIB", tempat: "Aula Contoh", alamat: "Jl. Contoh No. 2, Kota Contoh", maps: "" },
  ];
  c.kisah = {
    aktif: true,
    judul: "Perjalanan Kami",
    bab: [
      { tahun: "2022", judul: "Ta'aruf", isi: "Ini contoh isi bab kisah. Pembeli menuliskan cerita mereka sendiri di editor." },
      { tahun: "2026", judul: "Khitbah", isi: "Setiap bab punya tahun, judul, dan cerita singkat." },
      { tahun: "2027", judul: "Akad", isi: "Bab terakhir biasanya menuju hari pernikahan." },
    ],
  };
  c.teks.keluarga = "Keluarga Besar Bapak Contoh & Ibu Contoh\nKeluarga Besar Bapak Teladan & Ibu Teladan";
  c.hadiah = { ...c.hadiah, aktif: true, rekening: [{ bank: "Bank Contoh", nomor: "1234567890", nama: "Muhammad Fikri" }], kado: { penerima: "Salma Nur Azizah", telepon: "0800-0000-0000", alamat: "Jl. Contoh No. 2, Kota Contoh" } };
  // Foto stok Pexels (lisensi bebas pakai), hanya untuk demo.
  const f = (n: string) => `/invitations/demo/${n}.jpg`;
  c.foto = { sampul: f("sampul-zamrud"), pria: f("pria"), wanita: f("wanita-zamrud"), galeri: [f("g7"), f("g8"), f("g9"), f("g10"), f("g11"), f("g6")] };
  return c;
}
