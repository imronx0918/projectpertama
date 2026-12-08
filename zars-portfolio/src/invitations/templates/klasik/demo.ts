import { defaultContent, type InvitationContent } from "../../content";

/** Data contoh rekaan untuk /u/demo-klasik (bukan pasangan sungguhan). */
export function klasikDemo(): InvitationContent {
  const c = defaultContent();
  c.pria = { panggilan: "Raka", lengkap: "Raka Pratama", keterangan: "Putra pertama dari", ayah: "Bapak Contoh", ibu: "Ibu Contoh" };
  c.wanita = { panggilan: "Nadia", lengkap: "Nadia Lestari", keterangan: "Putri kedua dari", ayah: "Bapak Teladan", ibu: "Ibu Teladan" };
  c.acara = [
    { nama: "Akad Nikah", tanggal: "2027-06-12", mulai: "08:00", selesai: "09:30", zona: "WIB", tempat: "Masjid Contoh", alamat: "Jl. Contoh No. 1, Kota Contoh", maps: "" },
    { nama: "Resepsi", tanggal: "2027-06-12", mulai: "11:00", selesai: "14:00", zona: "WIB", tempat: "Gedung Serbaguna Contoh", alamat: "Jl. Contoh No. 2, Kota Contoh", maps: "" },
  ];
  c.kisah = {
    aktif: true,
    judul: "Love Story",
    bab: [
      { tahun: "2021", judul: "Pertemuan Pertama", isi: "Ini contoh isi bab kisah. Pembeli menuliskan cerita mereka sendiri di editor." },
      { tahun: "2024", judul: "Lamaran", isi: "Setiap bab punya tahun, judul, dan cerita singkat. Jumlah bab bisa sampai delapan." },
      { tahun: "2027", judul: "Hari Bahagia", isi: "Bab terakhir biasanya menuju hari pernikahan." },
    ],
  };
  c.teks.keluarga = "Keluarga Besar Bapak Contoh & Ibu Contoh\nKeluarga Besar Bapak Teladan & Ibu Teladan";
  c.hadiah = { ...c.hadiah, aktif: true, rekening: [{ bank: "Bank Contoh", nomor: "1234567890", nama: "Raka Pratama" }], kado: { penerima: "Nadia Lestari", telepon: "0800-0000-0000", alamat: "Jl. Contoh No. 2, Kota Contoh" } };
  // Foto stok Pexels (lisensi bebas pakai), hanya untuk demo.
  const f = (n: string) => `/invitations/demo/${n}.jpg`;
  c.foto = { sampul: f("sampul-klasik"), pria: f("pria"), wanita: f("wanita-klasik"), galeri: [f("g6"), f("g1"), f("g5"), f("g2"), f("g3"), f("g4")] };
  return c;
}
