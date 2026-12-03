# Revisi penuh zars.my.id — portofolio kreatif dwibahasa + toko (Midtrans)

Tanggal: 2026-12-03 · Kode: `zars-portfolio/` (PR #1) · Produksi: `~/apps/zars.my.id`, PM2 `zars-portfolio` :3000

## Maksud
Pemilik bukan hanya developer, tetapi juga desain grafis, editing video, Office, dll. Pengunjung harus
(1) melihat seluruh portofolio lintas bidang dan (2) mengetahui serta membeli produk kreatif digital dan jasa.

## Tujuan
- Identitas visual mengikuti logo ZARS (merah `#E62129`, oranye `#F08519`, hitam `#1D1819`, putih); kesan "kreator serba bisa", bukan hanya IT.
- Dwibahasa Indonesia (bawaan) & English di seluruh situs publik.
- Toko dengan **keranjang belanja** (diminta pemilik): beberapa produk digital dan/atau paket jasa dalam satu pesanan, satu kali bayar via Midtrans Snap; digital diunduh otomatis setelah lunas, jasa diberi brief per item setelah bayar.
- Panel admin: kategori portofolio/keahlian bebas, isian ID/EN, kelola produk, paket jasa, pesanan.

## Bukan tujuan
- Barang fisik, ongkir, resi. Akun/login pembeli. Kupon/diskon. Jumlah (qty) > 1 per produk (setiap produk maks 1 di keranjang). Email dari server (belum ada SMTP). Admin panel dwibahasa (tetap Indonesia).

## Anti-tujuan
- Status lunas ditentukan dari browser pembeli (harus dari notifikasi Midtrans + cek Status API).
- Berkas produk digital bisa diunduh tanpa membayar (berkas di luar `public/`, unduh lewat token pesanan).
- Server Key Midtrans terlihat di browser atau di repo.
- Isian EN wajib diisi (kosong = tampil versi ID).

## Batasan
- Next.js 15 App Router + Prisma SQLite + PM2 satu proses; di balik Cloudflare Tunnel (IP asli dari `CF-Connecting-IP`).
- Tanpa sudo untuk build/jalankan; memakai dependensi yang sudah ada (tanpa next-intl / SDK Midtrans: Snap & Status API dipanggil dengan `fetch`).
- Data produksi sudah ada (seed); migrasi Prisma harus mempertahankan data.

## Pendekatan
Dipilih pemilik: **Midtrans** + **keranjang belanja** (pembayaran otomatis) dibanding (1) pesan lewat WhatsApp — tak tercatat, manual; (2) checkout + transfer manual — perlu cek bukti tiap pesanan. Midtrans memberi verifikasi & pengiriman otomatis; konsekuensi: akun Production perlu verifikasi & ada biaya per transaksi. Dibangun dan diuji dengan Sandbox lebih dulu.

Dwibahasa (dipilih pemilik): kolom ID + EN per isian, EN kosong → ID.

Cara membangun (keputusan saya): revisi di atas kode yang ada (struktur App Router, admin, Server Actions, validasi zod, upload aman tetap dipakai), bukan proyek baru.

## Rancangan

### Tampilan
- Tema gelap hitam-hangat (`#120E0F`/`#1D1819`) dengan aksen merah→oranye (gradasi seperti logo), teks putih; logo PNG (versi putih di latar gelap) di navbar & footer, favicon dari simbol Z.
- Hero: nama + peran berganti (Developer · Graphic Designer · Video Editor · Office Specialist, dari data), adegan 3D diganti bentuk geometris bersudut tajam terinspirasi simbol "Z" logo (bukan rak server). Tetap `ssr:false`, ringan di HP.
- Bagian beranda: Hero → Tentang (bento + statistik) → Keahlian per bidang → Portofolio (filter kategori dinamis) → Produk & Jasa (cuplikan + tombol ke /shop) → Pengalaman → Kontak.

### Dwibahasa
- Bahasa disimpan di cookie `lang` (`id` bawaan, `en`), tombol ID/EN di navbar; `<html lang>` mengikuti. URL sama untuk kedua bahasa (keputusan saya: perubahan paling kecil; konsekuensi SEO bahasa Inggris lebih lemah).
- Teks bawaan UI dalam kamus `src/lib/i18n.ts` (`id`/`en`).
- Field konten dwibahasa: pasangan kolom `xxx` (ID) + `xxxEn` (EN), helper `t(obj, field, lang)` mengembalikan EN bila terisi, selain itu ID.

### Data (migrasi Prisma, data lama dipertahankan)
- `Profile`: + `roleEn`, `headlineEn`, `taglineEn`, `bioEn`, `statusTextEn`, `whatsapp`, `youtubeUrl`, `behanceUrl`; `roles` (teks dipisah koma untuk peran berganti) + `rolesEn`. Warna aksen default → merah/oranye logo.
- `Category` baru: `id, kind (PROJECT|SKILL), name, nameEn, slug, sortOrder`. `Project.category` & `Skill.category` jadi relasi `categoryId` (migrasi: buat kategori dari nilai lama).
- `Project`: + `titleEn`, `summaryEn`, `descriptionEn`; `techStack` dipakai sebagai "tools" (mis. Photoshop, Premiere, Excel); + `gallery` (daftar URL gambar), `videoUrl` (YouTube) untuk karya video.
- `Experience`: + `roleEn`, `descriptionEn`.
- `Product` baru: `id, type (DIGITAL|SERVICE), slug, title, titleEn, summary, summaryEn, description, descriptionEn, price (Int rupiah), thumbnail, gallery, filePath (DIGITAL, di luar public), fileName, deliveryDays (SERVICE), briefHint, briefHintEn, isActive, sortOrder`.
- `Order` baru: `id, code (ZRS-YYMMDD-XXXX), total, buyerName, buyerEmail, buyerWhatsapp, status (PENDING|PAID|EXPIRED|FAILED), midtransToken, paymentType, paidAt, accessToken (acak 32 byte, untuk halaman pesanan & unduh), adminNote, createdAt`.
- `OrderItem` baru: `id, orderId, productId, type, title (snapshot), price (snapshot), downloadCount (DIGITAL), brief, briefFiles, briefAt, workStatus (SERVICE: WAITING_BRIEF|IN_PROGRESS|DONE), deliveryNote`.

### Alur pembelian
1. `/shop` daftar produk (tab Digital / Jasa), `/shop/[slug]` detail + tombol "Tambah ke keranjang" dan "Beli sekarang". Ikon keranjang dengan jumlah item di navbar; laci/halaman `/cart` untuk melihat & menghapus item.
2. Keranjang disimpan di `localStorage` (hanya daftar `productId`; tanpa data pribadi). Saat checkout, server mengambil ulang produk aktif & harga dari DB (harga dari browser diabaikan; produk nonaktif/hilang dibuang dengan pemberitahuan).
3. Form checkout (nama, email, WA; validasi zod; rate limit per IP) → Server Action membuat `Order` PENDING + `OrderItem` lalu memanggil Snap API (`/snap/v1/transactions`, Server Key, `order_id=code`, `gross_amount=total`, `item_details` = item pesanan, customer) → jendela Snap (`snap.js` sandbox/production sesuai env). Keranjang dikosongkan setelah Snap selesai/pending.
4. Notifikasi `POST /api/midtrans/notify`: verifikasi `signature_key = sha512(order_id+status_code+gross_amount+serverKey)`, lalu konfirmasi ulang via Status API; `settlement`/`capture(accept)` → PAID (+`paidAt`, idempoten); `expire`→EXPIRED; `cancel|deny`→FAILED. Gross amount harus sama dengan `Order.total`.
5. Pembeli diarahkan ke `/order/[code]?t=accessToken`: status + daftar item. Bila PAID: tiap item DIGITAL → tombol unduh `/api/download/[itemId]?t=…` (stream berkas dari `storage/products/`, batas 10 unduhan per item); tiap item SERVICE → form brief (teks + maks 3 lampiran gambar/PDF 10 MB, sekali kirim) → IN_PROGRESS; admin set DONE + catatan per item. Saat PENDING halaman menampilkan tombol "Lanjutkan pembayaran" (Snap token sama) dan cek status ke server.
6. Pembeli diminta menyimpan link halaman pesanan; Midtrans mengirim bukti bayar ke email pembeli. Tombol "Butuh bantuan? WhatsApp" berisi kode pesanan.

### Admin
- Menu baru: Kategori, Produk (CRUD + unggah thumbnail & berkas digital privat), Pesanan (filter status, detail berisi semua item, brief & lampiran, ubah status jasa per item, catatan).
- Form profil/proyek/pengalaman/produk: tab atau kolom berdampingan "Indonesia / English".
- Kunci Midtrans di `.env` (`MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION`), bukan di panel (keputusan saya, demi keamanan; panel menampilkan status Sandbox/Production saja).

### Keamanan
- Notifikasi Midtrans: signature + Status API, idempoten, tanpa auth cookie (dikecualikan dari middleware).
- Token pesanan dibanding dengan waktu konstan; berkas produk & lampiran brief di `storage/` (bukan `public/`), nama acak, tipe dicek magic bytes.
- Rate limit checkout & brief per `CF-Connecting-IP`.

## Diserahkan ke pembangun
- Detail visual (tipografi, layout bento, animasi) dalam batas palet & arah di atas.
- Isi contoh (fallback/seed) baru yang lintas bidang dan dwibahasa — ditandai sebagai contoh.
- URL notifikasi Midtrans yang harus didaftarkan pemilik di dashboard: `https://zars.my.id/api/midtrans/notify`.
