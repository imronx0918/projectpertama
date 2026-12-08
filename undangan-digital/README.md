# Undangan Digital 3D Interaktif

Undangan pernikahan full-stack berkonsep **"Tactile 3D & Organic Motion"**: ornamen 3D prosedural yang bereaksi
terhadap scroll, kursor, dan giroskop HP; kartu kaca timbul; animasi pegas; musik dengan lirik tersinkronisasi;
RSVP real-time; dan Panel Admin CRUD lengkap.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · Framer Motion · React Three Fiber + Drei + three ·
Lucide React · Prisma 6 + SQLite · Zod.

## Jalankan Lokal

```bash
cd undangan-digital
npm install          # otomatis menjalankan prisma generate
npm run setup        # prisma db push + seed data contoh (prisma/dev.db)
npm run dev          # http://localhost:3000
```

Produksi:

```bash
npm run build && npm start   # port 3000
```

| Halaman | Keterangan |
|---|---|
| `/` | Undangan publik |
| `/?to=Nama+Tamu` | Sapaan nama tamu di sampul (+ kuota RSVP bila namanya ada di daftar tamu) |
| `/?theme=blue` · `emerald` · `adat` | Pratinjau tema tanpa mengubah tema aktif |
| `/admin` | Panel Admin — **PIN bawaan `123456`** (segera ganti di tab Konten & Tema → Keamanan) |

Tidak ada variabel lingkungan wajib. Opsional: `SESSION_SECRET` (lihat `.env.example`) sebagai rahasia tambahan
penanda tangan cookie admin.

## Fitur

### Visual 3D (tanpa file .glb/.gltf eksternal)
Semua ornamen dibuat prosedural di `src/components/three/` (Torus, Extrude, Lathe, MeshPhysicalMaterial,
MeshDistortMaterial, Sparkles). Peta pantulan logam/kaca memakai `Lightformer` (tanpa file HDR dari CDN), dan
`dpr={[1, 2]}` + `PerformanceMonitor` menurunkan jumlah partikel di perangkat lemah. Bila WebGL gagal, halaman tetap
tampil dengan latar gradasi.

| Tema | Ornamen |
|---|---|
| **Soft Blue** (`blue`, default) | Cincin kaca iridescent + cincin perak-biru bertaut, 5 blob awan distort, untaian mutiara, sparkles putih-biru |
| **Emerald Gold** (`emerald`) | Cincin kawin emas + berlian, ranting daun 3D (kaca zamrud & emas matte), bingkai bintang 8-sudut, debu emas |
| **Adat Modern** (`adat`) | Relief Gunungan perunggu berukir, gapura lengkung, bunga melati (LatheGeometry, instancing), lentera, sparkles tembaga |

Konfigurasi warna, font, dan pencahayaan tiap tema ada di `src/config/themes.ts`.

### Halaman Undangan
Sampul 3D + sapaan tamu → zoom masuk & musik mulai · hero & profil mempelai berbingkai blob yang bermorfosis ·
alur kisah berupa jalur SVG berkelok yang tergambar saat di-scroll · countdown ubin 3D · kartu Akad & Resepsi dengan
tilt, Google Maps, dan **Simpan ke Kalender (.ics)** · galeri masonry organik + lightbox (geser/keyboard) ·
kartu ATM/e-wallet 3D dengan **Salin Nomor** · form RSVP + dinding ucapan yang tersinkron tiap 12 detik.

### Musik & Lirik
- Sumber: MP3 upload (`public/uploads/audio`) atau URL eksternal.
- **Tidak pernah bisu:** tanpa MP3, atau bila file 404/gagal dimuat, otomatis beralih ke synthesizer Web Audio
  (piano + chime + pad, `src/components/music/synth.ts`).
- Vinyl 3D mini berputar, equalizer (spektrum nyata untuk synth), tombol tampil/sembunyi lirik.
- Lirik **LRC** (`[mm:ss.xx] teks`) disorot per baris dalam kapsul kaca melayang.

### Panel Admin (`/admin`)
1. **Konten & Tema** — tema aktif + pratinjau, data mempelai + foto, Akad & Resepsi, teks undangan,
   CRUD alur kisah & amplop digital (dengan urutan), ganti PIN.
2. **Galeri Foto** — upload banyak foto sekaligus (drag & drop), caption, urutan, hapus.
3. **Musik & Lirik** — upload MP3 / URL, judul, artis, autoplay; editor LRC dengan tombol
   **Sisipkan Timestamp Saat Ini** (atau `Ctrl/⌘ + Enter`) dan pratinjau sinkron.
4. **Tamu & RSVP** — CRUD tamu (Reguler/VIP/Keluarga, WhatsApp, kuota), link personal `?to=`,
   **Salin Link** & **Kirim via WhatsApp** (template pesan bisa diubah), statistik kehadiran, moderasi ucapan.

## Struktur

```
undangan-digital/
├── prisma/schema.prisma        # Setting, Story, Gift, Photo, Guest, Wish
├── prisma/seed.ts              # data contoh pernikahan + lirik LRC orisinal
├── public/sample/              # foto contoh (SVG lokal)
├── public/uploads/{images,audio}/   # hasil upload admin (tidak masuk git)
└── src/
    ├── config/themes.ts        # 3 tema: warna, font, lighting
    ├── app/page.tsx            # undangan publik (server: data + tema + tamu)
    ├── app/admin/page.tsx      # login PIN / dashboard
    ├── app/api/rsvp            # GET dinding ucapan, POST RSVP
    ├── app/api/upload          # upload gambar/audio (cek magic bytes, batas ukuran)
    ├── app/api/media/[...path] # penyaji file upload setelah build (dukung Range)
    ├── app/api/admin/*         # login, logout, settings, pin, CRUD [resource]/[id]
    ├── components/three/       # Scene3D + ornamen prosedural per tema
    ├── components/invitation/  # section-section undangan
    ├── components/music/       # provider audio, synth, vinyl, lirik
    ├── components/admin/       # dashboard, 4 tab, form & CRUD generik
    └── lib/                    # prisma, auth (cookie HMAC), PIN scrypt, LRC, ICS, format, validasi zod
```

## Catatan Keamanan
- PIN disimpan sebagai hash **scrypt** bergaram; cookie sesi `httpOnly` ditandatangani HMAC dan otomatis tidak
  berlaku setelah PIN diganti. Login dibatasi 6 percobaan / 5 menit per IP.
- Upload hanya untuk admin, tipe file diperiksa dari isi (magic bytes), maks. 8 MB gambar / 25 MB audio.
- RSVP dibatasi 6 kiriman / menit per IP dan memiliki honeypot anti-bot.
- Foto & lagu contoh adalah aset lokal/orisinal; ganti dengan milik Anda sendiri lewat Panel Admin.
