# Tiga Beban: video akhir tahun 2026 (Remotion)

Motion graphic vertikal 1080×1920, 30 fps, 83,6 detik. Seluruh gerak menempel ke voice-over asli
(`public/audio/voiceover.mp3`, dipasang utuh, `playbackRate = 1`).

## Jalankan

```bash
npm install
npm run dev          # Remotion Studio (pratinjau & geser waktu)
npm run render       # out/tiga-beban-2026.mp4
npm run master       # out/tiga-beban-2026-final.mp4 (volume -16 LUFS, maksimal 70 MB, butuh ffmpeg)
npm run render:vo    # versi tanpa ambient & SFX, hanya voice-over
npm run periksa      # QA: ukur semua teks di setiap frame (zona aman, tumpang tindih, terpotong)
```

## Mengubah waktu

Semua angka waktu ada di **`src/timeline.ts`**, dalam detik terhadap awal voice-over.

| Mau mengubah | Bagian |
| --- | --- |
| Semua visual lebih cepat/lambat dari suara | `GESER_VISUAL` |
| Satu kata atau kalimat | `K` (animasi yang menempel ke kata itu ikut bergeser) |
| Perpindahan adegan & aksi visual | `CUE` |
| Teks layar, ukuran, kapan hilang | `TEKS`, `AYAT`, `JUDUL`, `PILIHAN` |
| Warna langit sepanjang video | `SUASANA` |
| Watermark logo: letak, ukuran, kepekatan (0 = tanpa) | `WATERMARK` |
| Efek suara: detik, berkas, volume | `EFEK` |

Kalau voice-over diganti, isi ulang `K` dengan timestamp baru; adegan lain mengikuti.

## Struktur

```
src/
  timeline.ts        satu-satunya tempat angka waktu
  Video.tsx          susunan lapisan & audio
  babak/             satu berkas per babak + Outro
  komponen/          Benang (garis emas), DuniaBeban, Kalender, Batu, Pejalan, Teks, Langit, ...
  lib/pose.ts        semua bentuk benang & jadwal perubahannya (MORF)
  lib/dunia.ts       fisika tali & batu
  lib/angka.ts       jarak antar angka tahun, diukur dari tintanya
  lib/gerak.ts       pegas, getaran, dan letak(): posisi sub-piksel (jangan gerakkan benda lewat left/top, hasilnya bergetar)
scripts/
  periksa.mjs        QA tata letak otomatis
  lembar-kontak.mjs  cetak banyak detik jadi satu gambar (butuh ImageMagick)
  master.mjs         mastering volume & ukuran berkas
  buat_suara.py      sintesis ambient & SFX
  buat_tekstur.py    batu, kertas, kabut, grain
  buat_logo.py       memecah logo ZARS jadi 4 lapis untuk animasi outro
```

## Waktu aktual dari audio

Diukur dari file suara: dua mesin *forced alignment* yang saling dicocokkan, lalu diperiksa dengan awal energi gelombang.

| Babak | Detik | Kalimat (mulai–selesai) |
| --- | --- | --- |
| 1 Hook | 0,00–13,10 | Tinggal hitungan hari… 0,03–3,77 · Sebelum kalender… 4,55–6,53 · ada tiga beban… 6,96–9,72 · Jangan ikut dibawa… 10,29–12,41 |
| 2 Rencana | 13,10–27,20 | Pertama 13,31–13,80 · rencana… 14,35–16,40 · Belum berhasil… 17,14–19,64 · Kadang… 20,26–22,62 · Maafkan… 23,30–27,06 |
| 3 Omongan | 27,20–40,80 | Kedua 27,96–28,40 · omongan orang… 28,94–30,82 · Nggak semua suara… 31,47–34,09 · Yang paham… 34,69–37,18 · dan Allah… 37,64–40,65 |
| 4 Menunda | 40,80–55,60 | Ketiga 41,47–41,96 · kebiasaan… 42,45–44,38 · Entah itu… 45,01–46,24 · mulai lagi… 46,59–48,02 · atau sekadar… 48,38–50,47 · Perubahan besar… 51,08–55,54 |
| 5 Ayat & reset | 55,60–69,40 | Tenang aja 56,20–56,90 · Allah nggak pernah… 57,40–61,20 · Jadi sebelum… 61,88–63,66 · tarik napas 64,14–65,39 · ikhlaskan 65,78–67,34 · dan syukuri 67,54–69,07 |
| 6 Harapan & CTA | 69,40–79,98 | Semoga… 69,73–74,85 · Dari tiga hal tadi… 75,50–78,33 · Tulis di komentar 78,78–79,57 |
| Outro ZARS | 79,98–83,63 | (tanpa suara narator) |

## Aset

- Font lokal berlisensi SIL OFL (`public/fonts/LISENSI-OFL.txt`).
- Tekstur, ambient, dan efek suara dibuat sendiri oleh skrip di `scripts/` (tanpa sampel pihak ketiga, tanpa alat musik).
- Render memakai Chrome Headless yang diunduh Remotion otomatis. Untuk memakai Chrome sendiri: `REMOTION_CHROME=/path/ke/chrome`.
