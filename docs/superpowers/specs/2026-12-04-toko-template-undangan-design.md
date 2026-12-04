# Toko Template: Undangan Swalayan + Jasa Website Bertemplate — Rancangan

Tanggal: 2026-12-04 · Proyek: `zars-portfolio` (zars.my.id) · Status: menunggu persetujuan pemilik

## 1. Maksud dan alasan

Pemilik ingin toko zars.my.id menjual pembuatan website per kategori — **undangan pernikahan, website lembaga, website toko, dan lainnya** — dengan **banyak template**. Ikut template = lebih murah, custom = lebih mahal. Calon pembeli bisa **melihat demo** tiap template sebelum membeli, dan pembeli yang selesai bisa memberi **ulasan**.

Dua alur, dipilih pemilik:

- **Undangan = swalayan.** Pembeli mengisi sendiri dan undangan tayang otomatis, tanpa pemilik turun tangan.
- **Website lembaga/toko = jasa.** Pembeli memilih template/custom dan mengirim brief; pemilik yang mengerjakan (alur jasa yang sudah ada).

Ukuran berhasil: pemilik bisa menjual undangan tanpa mengerjakan tiap pesanan; menambah template baru tidak mengubah alur toko.

## 2. Tujuan, bukan tujuan, anti-tujuan

**Tujuan**
- Katalog template per kategori dengan demo hidup, harga Template vs Custom.
- Undangan: isi dulu (gratis, pratinjau terbatas) → bayar → editor penuh + tayang di `zars.my.id/u/<slug>`.
- Pratinjau langsung di samping editor.
- Ulasan bintang + komentar dari pembeli terverifikasi, dimoderasi pemilik.
- Konfirmasi bayar manual dari admin selama Midtrans belum disetujui.

**Bukan tujuan (tahap ini)**
- Akun/login pembeli (akses lewat tautan rahasia, seperti halaman pesanan sekarang).
- Pembuat template visual di admin (template baru = kode, dibuat pengembang).
- Domain sendiri per undangan (mis. `budi-ani.com`) dan subdomain per pasangan.
- Mesin swalayan untuk website lembaga/toko.

**Anti-tujuan (gagal walau "jalan")**
- Undangan penuh bisa dipakai/dibagikan tanpa membayar.
- Data tamu (RSVP, ucapan) atau foto pasangan bocor ke publik di luar undangannya, atau tautan edit bisa ditebak.
- Disk server penuh oleh foto draf yang tak pernah dibayar.
- Undangan Imron & Azizah yang sedang tayang (`imron-azizah.zars.my.id`, PHP) terganggu.

## 3. Batasan

- Stack yang ada: Next.js 15 App Router, React 19, Prisma 6 + SQLite, Tailwind, Server Actions, Midtrans Snap; bilingual ID/EN (`dict`, `pick()`); admin di `/admin`.
- Server rumahan: disk utama sisa ±16 GB → foto wajib dikompres & dibatasi jumlahnya; cadangan harian sudah mencakup `public/uploads` & `storage`.
- Midtrans masih ditinjau → pembayaran manual harus berfungsi penuh.
- Undangan PHP lama tetap jalan apa adanya; desainnya dipindahkan (port) sebagai template pertama, tidak menggantikan situs lama.
- Hanya karya/template nyata (aturan pemilik: jangan mengarang portofolio).

## 4. Pendekatan

| | Pendekatan | Untung | Rugi |
|---|---|---|---|
| **A (dipilih)** | Semua di zars.my.id (Next.js): mesin undangan, editor + pratinjau, katalog, ulasan | Satu aplikasi, satu admin, satu keranjang/Midtrans; template baru mudah ditambah | Desain undangan PHP harus dipindah ke React |
| B | Mesin undangan PHP dijadikan multi-pembeli, zars hanya menjual | Desain lama langsung terpakai | Dua sistem & dua admin, sambungan antar-aplikasi, data JSON sulit dikelola, pratinjau dibuat terpisah |
| C | Satu salinan PHP per pembeli | Paling cepat untuk pesanan pertama | Tiap pesanan dipasang manual — bertentangan dengan "swalayan" |

Pemilik memilih **A**.

## 5. Keputusan yang sudah diambil pemilik

1. Undangan diisi sendiri; lembaga & toko dikerjakan pemilik.
2. Ada demo per template **dan** ulasan pembeli; pratinjau langsung saat mengisi.
3. **Isi dulu, bayar kemudian.** Sebelum bayar, pratinjau **hanya sebagian** (tidak penuh). Undangan penuh hanya setelah bayar.
4. Pendekatan A.

## 6. Rancangan

### 6.1 Katalog & produk

- `Product` mendapat kolom:
  - `category` (`undangan` | `lembaga` | `toko` | `lainnya`, dapat bertambah) — untuk tab katalog.
  - `templateKey` (string, opsional) — khusus undangan: kunci komponen template di kode (mis. `klasik`).
  - `demoUrl` (opsional) — undangan: otomatis `/u/demo-<templateKey>`; lembaga/toko: tautan situs demo yang diisi admin.
  - `customPrice` (Int, opsional) — bila diisi, halaman produk menampilkan pilihan **Template** (harga `price`) dan **Custom** (harga `customPrice`).
- `OrderItem` mendapat `variant` (`TEMPLATE` | `CUSTOM`, snapshot) — harga snapshot sesuai varian.
- Tipe produk baru `INVITATION` di samping `DIGITAL` dan `SERVICE`.
- Halaman `/shop` diberi tab kategori; kartu produk menampilkan harga mulai, rata-rata bintang, dan tombol **Lihat demo**.
- Lembaga/toko tetap `SERVICE`: alur brief → dikerjakan → selesai yang ada sekarang, plus varian.

### 6.2 Undangan: data

Model baru `Invitation`:

- `slug` unik (huruf kecil, angka, tanda hubung; 3–40 karakter; daftar terlarang: `demo-*`, `admin`, dst.), dipilih pembeli, dicek ketersediaannya langsung.
- `productId`, `templateKey`, `orderItemId` (null selama draf).
- `status`: `DRAFT` → `ACTIVE` (dibayar) → `EXPIRED`. `DRAFT` yang tidak dibayar dihapus beserta fotonya setelah **14 hari**.
- `editToken` (32 byte acak, disimpan sebagai hash) — tautan rahasia untuk mengedit; dikirim di layar + bisa disalin, dan ikut di halaman pesanan setelah bayar.
- `content` (JSON tervalidasi Zod per versi skema): mempelai (nama lengkap/panggilan, orang tua), salam & ayat, kisah (bab), acara (nama, tanggal, jam mulai/selesai, zona, tempat, alamat, tautan peta), galeri (maks 12 foto), sampul, musik (unggah atau pilihan bawaan), rekening/hadiah, penutup, tema warna — mengikuti isian undangan Imron & Azizah.
- `activeUntil` = tanggal bayar + **1 tahun**.
- Model `InvitationWish` (RSVP + ucapan tamu): nama, kehadiran, jumlah, ucapan, waktu; batas laju per IP; pemilik undangan bisa menyembunyikan ucapan.

### 6.3 Undangan: alur pembeli

1. **Katalog** `/undangan` (atau tab Undangan di `/shop`) → **Lihat demo** membuka `/u/demo-<templateKey>` (undangan contoh lengkap, data rekaan yang jelas contoh).
2. **Coba isi**: buat draf (pilih template + slug) → dapat tautan edit rahasia. Saat draf, isian yang terbuka hanya **dasar**: nama mempelai, tanggal acara utama, foto sampul, tema warna.
3. **Pratinjau terbatas (draf)**: hanya bagian **Sampul**, **Mempelai**, dan **Hitung mundur** yang tampil; bagian lain tampil sebagai kartu terkunci "Bayar untuk membuka" + cap **PRATINJAU** di setiap bagian. Halaman `/u/<slug>` untuk draf hanya bisa dibuka lewat tautan edit (bukan publik) dan bertanda `noindex`.
4. **Bayar**: tombol **Bayar & Tayangkan** → masuk keranjang/checkout biasa (Midtrans, atau transfer manual yang dikonfirmasi admin). Setelah `PAID`: undangan `ACTIVE`, editor penuh terbuka, `/u/<slug>` publik.
5. **Editor penuh** (setelah bayar): formulir per bagian di kiri, **pratinjau langsung** di kanan (HP: tombol buka/tutup pratinjau). Simpan otomatis per bagian. Foto dikompres di peramban sebelum unggah (sisi terpanjang 1600 px, JPG).
6. **Bagikan**: pembuat tautan per tamu `?to=Nama` + tombol bagikan ke WhatsApp. Daftar RSVP & ucapan bisa dilihat dan diunduh (CSV) di editor.
7. **Custom**: varian Custom = pembeli bayar `customPrice` + mengisi brief desain. Item berstatus `WAITING_BRIEF`/`IN_PROGRESS` seperti jasa; pemilik membuat template khusus (kode) lalu memasangkannya ke undangan pembeli dari admin. Selama itu pembeli tetap bisa mengisi data dengan template dasar.
8. **Kedaluwarsa**: setelah `activeUntil`, `/u/<slug>` menampilkan "Undangan ini telah berakhir"; 30 hari kemudian foto & musik dihapus, teks dipertahankan untuk riwayat.

### 6.4 Template undangan

- Template = komponen React di `src/invitations/templates/<key>/` yang menerima `content` + mode (`draft`/`full`) dan merender halaman; satu registri `templates.ts` memetakan `templateKey` → komponen + metadata (nama, gambar katalog).
- Template pertama **`klasik`** = port desain undangan Imron & Azizah (bagian, animasi, musik, tema), dipindah dari `inc/view.php` + `assets/invite.{css,js}`.
- Demo per template = data contoh tetap di kode (bukan dari DB).

### 6.5 Ulasan

- Model `Review`: `productId`, `orderItemId` (unik — satu ulasan per item), bintang 1–5, komentar (maks 1000 karakter), nama tampil, `status` (`PENDING`/`APPROVED`/`REJECTED`), waktu.
- Formulir ulasan muncul di halaman pesanan untuk item yang **selesai**: undangan `ACTIVE`, jasa `DONE`, digital sudah diunduh.
- Tampil di halaman produk & rata-rata di kartu katalog hanya bila `APPROVED`. Admin menyetujui/menolak di menu **Ulasan**.

### 6.6 Admin

- **Produk**: isian `category`, `templateKey` (pilihan dari registri), `demoUrl`, `customPrice`.
- **Pesanan**: tombol **Tandai lunas (manual)** untuk pesanan `PENDING` (catat cara bayar + catatan), memicu efek yang sama dengan notifikasi Midtrans `PAID` (undangan aktif, dll.).
- **Undangan**: daftar undangan (slug, status, aktif sampai, pembeli), buka/nonaktifkan, perpanjang masa aktif, pasang template custom.
- **Ulasan**: antrean moderasi.

### 6.7 Keamanan & privasi

- Token edit 32 byte acak; yang disimpan hanya hash-nya; dibandingkan waktu-konstan. Semua aksi edit/unggah memeriksa token + status.
- Unggahan foto/musik: tipe & ukuran dicek di server (foto ≤ 5 MB setelah kompres, musik ≤ 8 MB MP3), nama acak, dibatasi per undangan.
- Draf & undangan tak aktif `noindex`; data RSVP hanya untuk pemegang token edit dan admin.
- Ucapan tamu: batas laju per IP, panjang dibatasi, ditampilkan sebagai teks biasa (tanpa HTML).

## 7. Yang diserahkan ke pembangun

- Bentuk tepat skema Zod `content` dan migrasi Prisma.
- Tata letak editor dan komponen formulir (ikuti gaya admin/komponen yang ada).
- Cara simpan otomatis (debounce) dan cara pratinjau menerima data (komponen yang sama dirender di sisi klien).
- Pekerjaan terjadwal pembersihan (draf 14 hari, media kedaluwarsa): pola cron/route yang ada di proyek.
- Urutan tahap pengerjaan (usulan saya: 1) varian + kategori + demo + bayar manual, 2) mesin undangan + template `klasik` + editor, 3) ulasan).

## 8. Keputusan saya (bisa dikoreksi pemilik)

- Alamat `zars.my.id/u/<slug>` (bukan subdomain) — tanpa urusan DNS per pembeli.
- Masa aktif 1 tahun; draf dihapus 14 hari; media kedaluwarsa dihapus 30 hari setelah berakhir.
- Isian & bagian yang terbuka saat draf: nama, tanggal, foto sampul, tema / Sampul, Mempelai, Hitung mundur.
- Ulasan dimoderasi; galeri maks 12 foto.
- Tidak ada akun pembeli; tautan rahasia.
- Pembuatan draf dibatasi per IP (mis. 5 per jam) dan per draf hanya foto sampul — mencegah disk diisi draf iseng.
- `OrderItem` mendapat `invitationId` (opsional) agar pembayaran tahu undangan mana yang diaktifkan.
- Teks tamu di undangan berbahasa Indonesia (template boleh menyediakan label EN nanti); editor & toko tetap bilingual.
- Musik: tahap awal hanya unggahan pembeli (tidak ada lagu bawaan — menghindari soal lisensi).
- Instruksi transfer manual (bank, nomor, atas nama) diisi pemilik di Profil/Pengaturan admin dan ditampilkan di halaman pesanan `PENDING`.
