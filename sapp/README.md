# SAPP — Sistem Automasi Perangkat Pembelajaran

Aplikasi web untuk menyusun perangkat ajar Kurikulum Merdeka jenjang **SD, SMP, dan SMK**. Rujukannya Permendikbudristek No. 12 Tahun 2024 serta Panduan Pembelajaran dan Asesmen Kemendikdasmen.

Guru cukup mengisi identitas kelas dan menempel **daftar isi buku pegangan**. Sekali klik, SAPP menyusun enam dokumen yang saling selaras dengan kode TP, bab, dan JP yang sama di semua dokumen:

| No | Dokumen | Isi |
|---|---|---|
| 1 | CP-TP-ATP | kode `TP.{kelas}.{n}`, JP, Profil Pelajar Pancasila / Dimensi Profil Lulusan |
| 2 | Prota | minggu efektif dan JP Ganjil & Genap |
| 3 | Promes | matriks bulan × minggu 1–5, penanda STS, SAS, libur, cadangan |
| 4 | Modul Ajar | Informasi Umum, Komponen Inti per pertemuan sesuai sintaks model, Lampiran |
| 5 | KKTP | rubrik 4 skala (Baru Berkembang–Mahir) atau interval, remedial/pengayaan |
| 6 | Asesmen | diagnostik, formatif, sumatif (kisi-kisi C1–C6, PG & uraian HOTS, kunci, pedoman skor) |

Semua dokumen bisa diedit langsung (inline) dan dibuat ulang per bab. Unduhan tersedia sebagai `.docx` per dokumen, `.docx` gabungan, atau ZIP, dalam ukuran A4 atau F4 (21,5 × 33 cm). Bisa juga dicetak ke PDF dari browser.

## Menjalankan secara lokal

Butuh Node.js 20 atau lebih baru.

```bash
cd sapp
npm install
cp .env.example .env      # SQLite lokal; isi API key AI bila ada (opsional)
npm run setup             # migrasi database + seeder data referensi SD/SMP/SMK
npm run dev               # http://localhost:3100
```

Untuk produksi: `npm run build && npm start`.

Tanpa API key AI, SAPP tetap berjalan dengan **generator template lokal**. Strukturnya lengkap, tetapi uraian materi, LKPD, dan soal disusun dari judul bab dan sub-bab. Isi salah satu `OPENAI_API_KEY` (atau endpoint lain yang kompatibel dengan OpenAI), `ANTHROPIC_API_KEY`, atau `GEMINI_API_KEY` di `.env` untuk penjabaran yang lebih dalam. Status engine yang aktif tampil di pojok kanan atas.

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` / `npm start` | server pengembangan / produksi (port 3100) |
| `npm run build` | `prisma generate` + `next build` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run setup` | `prisma migrate deploy` + seeder |
| `npm run db:seed` | isi ulang data referensi (mapel, CP, konsentrasi, katalog daftar isi) |
| `npm run db:mysql-schema` | buat `prisma/schema.mysql.prisma` untuk MySQL/MariaDB |
| `npm run data:export` / `data:import` | pindahkan data guru antar-database (lihat INTEGRATION.md) |
| `npm run smoke` | uji ujung-ke-ujung: 3 kasus SD/SMP/SMK + ekspor DOCX |

## Struktur

```
src/
  app/                      halaman (form, workspace, cetak, riwayat, pengaturan) + REST /api/v1
  components/               UI: form, docs (pratinjau dokumen), workspace, print
  lib/
    kurikulum/              fase, profil, model pembelajaran, kalender, data seeder
    daftar-isi/             parser daftar isi + referensi tersimpan antarguru
    ai/                     client (OpenAI-compatible/Anthropic/Gemini), prompts, book-expander
    generator/              perencana (sumber kebenaran tunggal), dokumen, pipeline, regenerate, template
    export/                 docx-generator (kop, A4/F4, tanda tangan), zip
    integration/            adapter: satu-satunya titik sambung ke aplikasi sekolah
    repo/                   akses data Prisma
prisma/                     schema (SQLite, siap MySQL), migrasi, seed
```

Rencana penggabungan ke aplikasi manajemen sekolah (MySQL/MariaDB, session login) ada di **[INTEGRATION.md](./INTEGRATION.md)**.
