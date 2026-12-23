// Data fiktif untuk demo template Cakrawala Falak, beserta hitungan langit (fungsi murni, diuji di tests/falak.test.ts).

export const NAV = [
  { id: "hari", label: "Satu hari" },
  { id: "hafalan", label: "Hafalan" },
  { id: "pengajar", label: "Pengajar" },
  { id: "biaya", label: "Biaya" },
] as const;

/** Jam desimal; kegiatan terakhir melewati tengah malam. Berurutan dan menutup 24 jam penuh. */
export const DAY = [
  { from: 3.5, to: 5.5, title: "Tahajud, Subuh, setoran", body: "Hafalan baru disetorkan kepada musyrif, satu guru untuk sepuluh santri." },
  { from: 5.5, to: 7, title: "Sarapan dan kebersihan", body: "Kamar, halaman, dan dapur dirawat bergiliran oleh santri." },
  { from: 7, to: 12, title: "Sekolah formal", body: "Kurikulum nasional dengan jam tambahan untuk matematika dan fisika." },
  { from: 12, to: 13.5, title: "Zuhur dan makan siang", body: "Salat berjamaah, lalu makan bersama dan istirahat singkat." },
  { from: 13.5, to: 15, title: "Kelas kitab dan falak", body: "Fikih, bahasa Arab, serta perhitungan waktu salat dan arah kiblat." },
  { from: 15, to: 17.5, title: "Asar, olahraga, klub", body: "Panahan, renang, robotika, atau bengkel teleskop." },
  { from: 17.5, to: 20, title: "Magrib, murajaah, Isya", body: "Mengulang hafalan lama berpasangan sampai lancar." },
  { from: 20, to: 21.5, title: "Belajar malam", body: "Tugas sekolah, atau pengamatan bintang saat langit cerah." },
  { from: 21.5, to: 3.5, title: "Istirahat", body: "Lampu kamar dipadamkan pukul 21.30. Gawai disimpan pengurus." },
];

export const YEARS = [
  { label: "Kelas 7", juz: 4, note: "Memperbaiki bacaan, lalu mulai dari juz 30." },
  { label: "Kelas 8", juz: 9, note: "Setoran harian satu halaman." },
  { label: "Kelas 9", juz: 14, note: "Ujian terbuka pertama di hadapan orang tua." },
  { label: "Kelas 10", juz: 20, note: "Murajaah mulai mendapat porsi lebih besar." },
  { label: "Kelas 11", juz: 26, note: "Santri mendampingi setoran adik kelas." },
  { label: "Kelas 12", juz: 30, note: "Khatam, lalu pengulangan sebelum ujian akhir." },
];

export const TEACHERS = [
  { name: "KH. Abdul Mannan Hasyim", role: "Pengasuh", note: "Mengasuh pesantren sejak 1996" },
  { name: "Ustazah Laila Nurhidayah", role: "Kepala tahfidz", note: "Pemegang sanad qiraah Hafs" },
  { name: "Dr. Bagus Prakoso", role: "Kepala observatorium", note: "Peneliti hilal dan astronomi" },
  { name: "Nur Aini Rahmawati, M.Si.", role: "Kepala sekolah", note: "Guru fisika selama 17 tahun" },
];

export const FEES = [
  { item: "Pendaftaran dan tes", when: "Sekali", amount: 350_000 },
  { item: "Uang pangkal", when: "Sekali, bisa diangsur 4 kali", amount: 12_500_000 },
  { item: "Asrama dan makan", when: "Per bulan", amount: 1_450_000 },
  { item: "Pendidikan", when: "Per bulan", amount: 850_000 },
];

export const fmtHour = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}.${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

const SYNODIC = 29.530588853;
/** Umur bulan rata-rata (hari) dihitung dari ijtimak 6 Januari 2000 18.14 UTC. Meleset sampai ±0,6 hari, cukup untuk hiasan. */
export function moonAge(date: Date) {
  const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86_400_000;
  return ((days % SYNODIC) + SYNODIC) % SYNODIC;
}
/** Bagian piringan bulan yang terang, 0–1. */
export const moonLight = (age: number) => (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2;

export function moonName(age: number) {
  const names = ["Bulan baru", "Sabit awal", "Paruh awal", "Cembung awal", "Purnama", "Cembung akhir", "Paruh akhir", "Sabit akhir"];
  return names[Math.round((age / SYNODIC) * 8) % 8]!;
}

/** Bentuk bagian terang bulan berjari-jari r di pusat (0,0). Awal bulan terang di kanan. */
export function moonPath(age: number, r: number) {
  const waxing = age < SYNODIC / 2;
  const k = Math.cos((2 * Math.PI * age) / SYNODIC); // 1 = baru, -1 = purnama
  const rx = Math.abs(k * r).toFixed(2);
  const outer = waxing ? 1 : 0;
  const inner = (k > 0) === waxing ? 0 : 1;
  return `M0 ${-r}A${r} ${r} 0 0 ${outer} 0 ${r}A${rx} ${r} 0 0 ${inner} 0 ${-r}Z`;
}
