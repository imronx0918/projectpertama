# Sabtu Terakhir — video vertikal ZARS

Motion graphic 9:16 (1080×1920, 30 fps, 77,8 detik) untuk TikTok/Reels, dibuat dengan [Remotion](https://remotion.dev) dan disinkronkan ke `public/voice-over.mp3`.

## Menjalankan

```bash
npm install
npm run dev                # Remotion Studio: pratinjau + timeline per babak
npm run render             # out/sabtu-terakhir.mp4
npm run render:tanpa-sfx   # versi hanya voice-over
npm run cek                # ukur semua teks: safe zone, tumpang tindih, terpotong
```

`npm run sfx` hanya perlu dijalankan kalau ingin membuat ulang efek suaranya.

## Menggeser waktu

Semua waktu ada di **`src/timeline.ts`**:

| Yang mau diubah | Ubah di |
| --- | --- |
| Satu frasa terlalu cepat/lambat | `NUDGE`, misalnya `{hookSore: -0.05}` |
| Waktu satu kata | `PHRASES` |
| Ketukan gambar (balok jatuh, jendela terbuka, dst.) | `CUES` |
| Batas babak | `SCENES` |
| Volume suara, efek suara, lama outro | `VOICE.gainDb`, `SFX`, `OUTRO_SECONDS` |
| Watermark logo (posisi, ukuran, transparansi, matikan) | `WATERMARK` |

Teks, gambar, dan efek suara membaca dari sumber yang sama, jadi ikut bergeser bersama. Setelah mengubah, jalankan `npm run cek`.

Letak dan ukuran teks Arab ada di `LETAK` (`src/components/Hadith.tsx`). `npm run cek` tidak mengukur jarak harakat antarbaris, jadi kalau bagian ini diubah, perbesar frame-nya dan lihat langsung.

## Timestamp aktual

Hasil forced alignment dari file audio asli (lihat [Cara timestamp didapat](#cara-timestamp-didapat)). Satuan detik.

| Babak | Frasa | Mulai | Selesai |
| --- | --- | ---: | ---: |
| **1 · Hook** (0,00–6,57) | Pernah nggak sih, | 0,10 | 0,86 |
| | niatnya Sabtu ini cuma mau rebahan 5 menit, | 1,32 | 3,65 |
| | eh tahu-tahu udah sore aja. | 4,15 | 5,88 |
| **2 · Scrolling** (6,41–16,16) | Dari pagi jempol nggak berhenti scroll. | 6,55 | 8,53 |
| | Badan bukannya makin seger, | 9,14 | 10,56 |
| | pikiran malah tambah penuh, | 10,91 | 12,16 |
| | dan rasanya hari libur lewat gitu aja tanpa sisa. | 12,72 | 15,70 |
| **3 · Hadis** (15,86–33,33) | Padahal, | 16,28 | 16,95 |
| | jauh sebelum ada istilah weekend, | 17,21 | 19,09 |
| | Rasulullah pernah ngingetin satu hal yang kena banget sama kebiasaan kita. | 19,56 | 23,29 |
| | Beliau bilang, | 24,03 | 24,72 |
| | ada dua nikmat yang sering bikin manusia tertipu dan rugi. | 25,27 | 28,49 |
| | **Kesehatan,** | 29,13 | 29,87 |
| | **dan waktu luang.** | 30,43 | 31,15 |
| | Coba rasain deh. | 31,91 | 32,63 |
| **4 · Kontras** (32,88–49,28) | Pas lagi padat-padatnya Senin sampai Jumat, | 33,28 | 35,43 |
| | kita ngeluh pengen libur. | 35,72 | 36,99 |
| | Pas badan drop dan sakit, | 37,68 | 39,04 |
| | kita kangen bisa beraktivitas. | 39,35 | 40,78 |
| | Tapi giliran sehat dan luang dikasih barengan di hari Sabtu, | 41,58 | 44,90 |
| | kita malah sering ngehabisinnya buat hal yang diem-diem nguras tenaga. | 45,43 | 48,76 |
| **5 · Resolusi** (49,00–66,66) | Mumpung ini juga Sabtu terakhir di tahun 2026, | 49,30 | 52,26 |
| | nggak harus kok memaksa diri jadi super produktif. | 52,69 | 54,94 |
| | Cukup berhenti sebentar, | 55,65 | 56,79 |
| | dan istirahat dengan sadar. | 57,08 | 58,50 |
| | Taruh HP-nya, | 59,24 | 60,02 |
| | hirup nafas dalam, | 60,61 | 61,75 |
| | ngobrol sama orang rumah, | 62,24 | 63,45 |
| | atau sekedar duduk tenang | 63,86 | 65,07 |
| | dan mengucap syukur. | 65,07 | 65,95 |
| **6 · Penutup** (66,16–74,35) | Selamat menikmati hari Sabtu ya. | 66,56 | 68,01 |
| | Ngomong-ngomong, | 68,58 | 69,27 |
| | kamu tim istirahat beneran | 69,55 | 70,97 |
| | atau masih kejebak scroll? | 71,07 | 72,34 |
| | Tulis di komentar. | 72,83 | 73,56 |
| **Outro** (73,75–77,80) | logo ZARS + zars.my.id | 74,04 | 77,80 |

Batas babak sengaja tumpang tindih sepersekian detik karena transisinya menyatu.

## Konsep visual: dari cahaya layar ke cahaya jendela

Jendela lengkung sudah ada di ruangan sejak frame pertama, tapi tokohnya sibuk menatap layar. Di akhir, jendela itulah yang menggantikan layar HP. Benang keduanya adalah setitik cahaya yang terus berubah bentuk: percik di gelap → dua nikmat (sehat & luang) → matahari Sabtu → terkuras jadi bara → manik ke-52 → cahaya jendela.

- **Hook** — rebahan "5 menit", lalu langit, jam, dan bayangan melesat jadi sore; penghitung waktu membocorkan 7 jam 42 menit.
- **Scrolling** — kamera masuk ke layar; jempol menggeser tepat di kata-katanya, energi badan surut, kepala dijejali notifikasi, tanggal 26 Desember luruh jadi debu.
- **Hadis** — sunyi, langit berputar mundur, lalu panel lengkung berisi teks Arab berharakat. Di jeda "Kesehatan," dan "dan waktu luang." semuanya meredup kecuali kata yang disebut.
- **Kontras** — indikator Sehat/Luang dibawa dari panel hadis: padat (sehat ✓ luang ✕), sakit (sehat ✕ luang ✓), lalu Sabtu saat keduanya menyatu jadi matahari dan disedot HP.
- **Resolusi** — 52 Sabtu dalam satu cincin; daftar tugas gugur jadi daun; tombol pause berubah jadi jendela yang terbuka; empat aksi tampil di dalam bingkainya.
- **Penutup** — sofa dan pose yang sama dengan hook, kini terang dan tanpa HP; polling dua kartu; kolom komentar yang terketik mengikuti suara; watermark membesar jadi logo outro.

Nabi ﷺ tidak pernah digambarkan, hanya disebut lewat teks dan cahaya. Semua tokoh digambar tanpa wajah.

## Isi folder

```
public/voice-over.mp3     audio asli, tidak dipotong atau diubah kecepatannya
public/brand, fonts, sfx  logo ZARS, font (lisensi OFL), efek suara buatan sendiri
src/timeline.ts           semua waktu
src/scenes/               satu file per babak
src/components/           teks kinetik, ruangan, tokoh, HP, panel hadis, suara, dst.
scripts/                  cek tata letak, pembuat efek suara, potret frame
```

## Cara timestamp didapat

1. Durasi dibaca `ffprobe`: 73,796 detik. Jeda antar kalimat dibaca `silencedetect` (33 jeda).
2. Isi rekaman ditranskrip Whisper tanpa diberi naskah untuk memastikan kata-katanya sama. Satu perbedaan: narator mengucapkan "diem-diem", bukan "diam-diam", dan teks layar mengikuti ucapannya.
3. Waktu tiap kata dihitung tiga aligner berbeda (dua model CTC dan satu HMM), diambil mediannya, lalu dirapatkan ke awal bunyi. Selisih antar aligner: median 22 ms, paling jauh 81 ms.
