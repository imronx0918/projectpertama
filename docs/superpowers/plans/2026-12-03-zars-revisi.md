# Revisi zars.my.id Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ubah portofolio developer menjadi portofolio kreator serba bisa, dwibahasa ID/EN, dengan toko produk digital + jasa berkeranjang yang dibayar via Midtrans Snap.

**Architecture:** Revisi di atas `zars-portfolio/` (Next.js 15 App Router, Server Actions, Prisma SQLite, zod). Bahasa dari cookie `lang`; konten dwibahasa = kolom `xxx` + `xxxEn`. Toko: keranjang `localStorage` → Server Action checkout (harga dari DB) → Snap API via `fetch` → notifikasi Midtrans (signature + Status API) menandai lunas → halaman pesanan bertoken untuk unduh/brief.

**Tech Stack:** Next.js 15, React 19, Prisma 6 (SQLite), zod 4, Tailwind 3, R3F, jose; uji unit `node --test` via `tsx` (sudah ada di devDependencies).

**Spec:** `docs/superpowers/specs/2026-12-03-zars-revisi-design.md`

## Global Constraints
- Palet logo: merah `#E62129`, oranye `#F08519`, hitam `#1D1819`, putih; latar gelap hangat `#120E0F`.
- Bahasa bawaan `id`; cookie `lang` bernilai `id|en`; EN kosong → tampil ID.
- Tanpa dependensi baru (tanpa next-intl, tanpa SDK Midtrans).
- Env baru: `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION` (`"true"|"false"`). Server Key tidak pernah dikirim ke klien.
- Berkas produk digital & lampiran brief di `storage/` (di luar `public/`), di-.gitignore.
- Harga integer rupiah; `gross_amount` = jumlah harga item dari DB.
- Panel admin berbahasa Indonesia; situs publik dwibahasa.
- Migrasi mempertahankan data yang sudah ada di produksi.

## Review Focus
- Notifikasi Midtrans palsu/diulang (signature salah, nominal beda, notifikasi `settlement` dua kali) → pesanan tidak berubah / tetap idempoten. Uji di Task 6.
- Harga di keranjang dimanipulasi atau produk dinonaktifkan setelah masuk keranjang → total dihitung ulang dari DB, item nonaktif dibuang. Uji di Task 6.
- Link unduh/halaman pesanan dengan token salah, pesanan belum lunas, atau melebihi 10 unduhan → 403/404, berkas tidak keluar. Uji di Task 7.
- Pengunjung memilih EN tetapi konten EN kosong → tampil teks ID, bukan string kosong. Uji di Task 1.
- Lampiran brief berupa skrip/berkas menyamar (ekstensi .png isi PHP) → ditolak magic bytes. Uji di Task 7.

---

### Task 1: Kamus & pemilih bahasa

**Files:**
- Create: `src/lib/i18n.ts`, `src/lib/locale.ts`, `src/components/LangToggle.tsx`, `tests/i18n.test.ts`
- Modify: `package.json` (script `"test": "node --import tsx --test tests/*.test.ts"`)

**Interfaces:**
- Produces: `type Lang = "id" | "en"`; `dict: Record<Lang, Dict>` (semua teks UI publik); `pick<T>(obj: T, field: keyof T & string, lang: Lang): string` (mengembalikan `obj[field+"En"]` bila `lang==="en"` dan terisi, selain itu `obj[field]`); `formatRupiah(n: number): string` (`"Rp150.000"`); `getLang(): Promise<Lang>` (server, baca cookie, default `id`); action `setLang(lang: Lang)` (set cookie 1 tahun, `revalidatePath("/")`).

- [ ] Tulis `tests/i18n.test.ts`: `pick({title:"Halo",titleEn:""},"title","en") === "Halo"`; `pick({title:"Halo",titleEn:"Hello"},"title","en") === "Hello"`; `pick(..., "id") === "Halo"`; `formatRupiah(150000) === "Rp150.000"`; setiap kunci di `dict.id` ada di `dict.en`.
- [ ] Jalankan `npm test` → GAGAL (modul belum ada).
- [ ] Implementasi; `LangToggle` = dua tombol ID/EN memanggil `setLang`.
- [ ] `npm test` → LULUS. Commit.

### Task 2: Skema data & migrasi

**Files:**
- Modify: `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/fallback.ts`, `src/lib/types.ts`, `src/lib/data.ts`, `src/lib/constants.ts`
- Create: migrasi `prisma/migrations/<ts>_kreatif_toko/migration.sql`

**Interfaces:**
- Produces model sesuai spec bagian "Data": `Category{kind:"PROJECT"|"SKILL"}`, `Project.categoryId`, `Skill.categoryId`, field `*En`, `Project.gallery` (teks JSON array), `Project.videoUrl`, `Profile.roles/rolesEn/whatsapp/youtubeUrl/behanceUrl`, `Product`, `Order`, `OrderItem` (status string sesuai spec).
- `getPortfolioData()` mengembalikan juga `categories: CategoryDTO[]` dan `products: ProductDTO[]` (aktif, urut `sortOrder`).

- [ ] Ubah skema; buat migrasi dengan `prisma migrate dev --create-only`, tambahkan SQL yang membuat baris `Category` dari nilai `category` lama dan mengisi `categoryId` sebelum kolom lama dibuang.
- [ ] Uji migrasi pada salinan `zars.db` produksi: `DATABASE_URL=file:/tmp/uji.db npx prisma migrate deploy` → sukses; jumlah Project/Skill/Experience sama dengan sebelum; tiap Project punya `categoryId`.
- [ ] Ganti fallback & seed dengan contoh lintas bidang (Web & App, Desain Grafis, Video, Office & Data) + 2 produk digital + 2 paket jasa contoh, dwibahasa. Seed TIDAK menimpa profil/konten yang sudah ada (hanya membuat bila kosong), admin tetap di-upsert dari env.
- [ ] `npx tsc --noEmit` → 0 galat. Commit.

### Task 3: Identitas visual & kerangka

**Files:**
- Modify: `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/three/Hero3DScene.tsx`, `src/app/icon.svg`
- Create: `public/brand/logo-putih.png`, `public/brand/logo-utama.png`, `src/components/ui/Logo.tsx` (ganti isi), `src/components/CartButton.tsx` (dipakai Task 6, mula-mula hanya ikon + jumlah dari `useCart`)

**Interfaces:**
- Consumes: `getLang`, `dict`, `LangToggle` (Task 1).
- Produces: token warna Tailwind `zred #E62129`, `zorange #F08519`, `zink #1D1819`, `zbg #120E0F`; `<html lang>` = bahasa aktif.

- [ ] Ganti palet & font, navbar (logo, menu dwibahasa: Beranda/Tentang/Portofolio/Toko/Kontak, LangToggle, CartButton), footer.
- [ ] Ganti adegan 3D: bentuk geometris bersudut tajam (prisma/strip miring merah-oranye ala simbol Z), partikel ringan; hormati `prefers-reduced-motion`.
- [ ] Verifikasi: `npm run build` sukses; potret beranda 390×844 & 1280×800 (Firefox headless) — logo tampil, tidak ada warna biru/hijau tersisa. Commit.

### Task 4: Bagian publik dwibahasa & kategori dinamis

**Files:**
- Modify: `src/app/page.tsx`, `src/components/sections/{Hero,About,Projects,Experience,Contact,ContactForm}.tsx`, `src/app/projects/[slug]/page.tsx`, `src/lib/utils.ts` (`formatPeriod` menerima `lang`)
- Create: `src/components/sections/Skills.tsx`, `src/components/sections/ShopTeaser.tsx`, `src/components/ui/VideoEmbed.tsx`, `src/components/ui/Gallery.tsx`

**Interfaces:**
- Consumes: `pick`, `dict`, `getLang`, `PortfolioData` (Task 2).
- `VideoEmbed({url})` hanya menerima URL YouTube (`youtube.com/watch?v=`, `youtu.be/`), selain itu tidak merender.

- [ ] Hero dengan peran berganti dari `roles`/`rolesEn`; Skills per kategori; Portofolio dengan filter kategori dari DB; detail proyek menampilkan galeri & video; ShopTeaser 3 produk + tombol ke `/shop`; semua teks via `dict`/`pick`.
- [ ] Unit test `tests/video.test.ts`: `youtubeId("https://youtu.be/abc123XYZ_-")==="abc123XYZ_-"`, `youtubeId("https://evil.com/x")===null`.
- [ ] Verifikasi: `npm test`, build, potret ID & EN (cookie `lang=en`) — teks berganti, konten EN kosong tampil ID. Commit.

### Task 5: Admin konten dwibahasa & kategori

**Files:**
- Modify: `src/lib/validators.ts`, `src/app/admin/_actions/{projects,skills,experiences,profile}.ts`, `src/components/admin/{ProfileForm,ProjectForm,SkillForm,ExperienceForm,AdminSidebar}.tsx`, halaman admin terkait
- Create: `src/app/admin/_actions/categories.ts`, `src/app/admin/(panel)/categories/page.tsx`, `src/components/admin/CategoryForm.tsx`, `src/components/admin/BilingualField.tsx`, `src/components/admin/GalleryInput.tsx`

**Interfaces:**
- `BilingualField({name, label, multiline?, defaultId, defaultEn, errors})` merender input `name` dan `name+"En"` berdampingan (label "Indonesia"/"English (opsional)").
- Kategori: `saveCategory`, `deleteCategory` (tolak hapus bila masih dipakai, pesan "Kategori masih dipakai N item").

- [ ] Skema zod menerima field `*En` opsional, `categoryId` harus ada di DB dengan `kind` yang cocok.
- [ ] Verifikasi: tsc, build; uji manual lewat panel (login, buat kategori "Editing Video", proyek dengan video & galeri, cek tampil di publik). Commit.

### Task 6: Toko, keranjang, checkout Midtrans, notifikasi

**Files:**
- Create: `src/lib/midtrans.ts`, `src/lib/orders.ts`, `src/lib/cart.tsx` (context + `useCart`), `src/app/shop/page.tsx`, `src/app/shop/[slug]/page.tsx`, `src/app/cart/page.tsx`, `src/components/shop/{ProductCard,AddToCart,CheckoutForm}.tsx`, `src/app/actions/checkout.ts`, `src/app/api/midtrans/notify/route.ts`, `tests/midtrans.test.ts`, `tests/orders.test.ts`
- Modify: `src/middleware.ts` (matcher tetap `/admin/:path*`, `/api/upload/:path*` — notify & download publik), `.env.example`

**Interfaces:**
- `midtransSignature(orderId: string, statusCode: string, grossAmount: string, serverKey: string): string` (sha512 hex).
- `mapMidtransStatus(s: {transaction_status: string; fraud_status?: string}): "PAID"|"PENDING"|"EXPIRED"|"FAILED"` (`settlement`→PAID, `capture`+`accept`→PAID, `capture`+lain→PENDING, `pending`→PENDING, `expire`→EXPIRED, `cancel|deny|failure`→FAILED).
- `createSnap(order, items): Promise<{token: string; redirect_url: string}>`; `getStatus(code): Promise<StatusResponse>`.
- `buildOrderItems(productIds: string[], products: ProductDTO[]): {items, total, dropped: string[]}` (dedupe id, buang yang tak aktif/tak ada).
- `newOrderCode(date: Date): string` → `/^ZRS-\d{6}-[A-Z0-9]{4}$/`.
- `applyNotification(payload): Promise<"ok"|"ignored">` di `orders.ts`: signature salah → throw 403; nominal ≠ `Order.total` → ignored; status dari `getStatus` (bukan payload); PAID hanya sekali (`paidAt` tidak berubah bila sudah PAID).
- Cart: `localStorage["zars-cart"]` = `string[]` productId.

- [ ] Tulis `tests/midtrans.test.ts` (signature cocok dengan contoh hitung manual `sha512("ZRS-261203-AB12"+"200"+"150000.00"+"SB-Mid-server-x")`; semua cabang `mapMidtransStatus`) dan `tests/orders.test.ts` (`buildOrderItems` membuang id nonaktif & duplikat dan total = jumlah harga DB walau input berisi id ganda; `newOrderCode` cocok pola).
- [ ] `npm test` → GAGAL; implementasi; `npm test` → LULUS.
- [ ] Halaman toko, keranjang, checkout (Snap.js dimuat dari `app.sandbox.midtrans.com`/`app.midtrans.com` sesuai env; Client Key via prop server), rate limit checkout 10/10 menit per IP.
- [ ] Verifikasi end-to-end Sandbox: checkout 2 item → bayar simulasi QRIS di simulator Midtrans → POST notify (dari Midtrans atau tiruan bersignature) → Order PAID; kirim notify yang sama lagi → `paidAt` tetap; notify signature salah → 403. Commit.

### Task 7: Halaman pesanan, unduh, brief

**Files:**
- Create: `src/app/order/[code]/page.tsx`, `src/components/shop/{OrderStatus,BriefForm}.tsx`, `src/app/actions/brief.ts`, `src/app/api/download/[itemId]/route.ts`, `src/lib/storage.ts`, `tests/storage.test.ts`
- Modify: `src/lib/uploads.ts` (ekspor `detectFileType` yang juga mengenali PDF `%PDF`), `.gitignore` (`storage/`)

**Interfaces:**
- `verifyOrderAccess(code: string, token: string): Promise<Order|null>` (pembanding waktu-konstan `timingSafeEqual`).
- `STORAGE_ROOT = path.join(process.cwd(), "storage")`, subfolder `products/`, `briefs/`.
- Download: 404 bila token salah/item bukan DIGITAL; 403 bila order bukan PAID atau `downloadCount >= 10`; sukses → stream dengan `Content-Disposition: attachment; filename="<fileName>"`, `downloadCount+1`.
- Brief: hanya item SERVICE pada order PAID dan `briefAt` null; teks 10–5000 karakter; ≤3 lampiran, masing-masing ≤10 MB, tipe jpg/png/webp/pdf via magic bytes; set `workStatus="IN_PROGRESS"`.

- [ ] Tulis `tests/storage.test.ts`: `detectFileType` → `"pdf"` untuk buffer `%PDF-1.7`, `null` untuk `<?php` walau dinamai `.png`.
- [ ] Implementasi; `npm test` → LULUS.
- [ ] Verifikasi curl: unduh token salah → 404, order PENDING → 403, unduhan ke-11 → 403. Commit.

### Task 8: Admin produk & pesanan

**Files:**
- Create: `src/app/admin/_actions/{products,orders}.ts`, `src/app/admin/(panel)/products/{page,new/page,[id]/edit/page}.tsx`, `src/app/admin/(panel)/orders/{page,[id]/page}.tsx`, `src/components/admin/{ProductForm,ProductFileUpload}.tsx`, `src/app/api/admin/product-file/route.ts`, `src/app/api/admin/brief-file/[itemId]/[n]/route.ts`
- Modify: `src/middleware.ts` (matcher + `/api/admin/:path*`), `AdminSidebar.tsx`, dashboard admin (ringkasan pesanan & pendapatan lunas)

**Interfaces:**
- Unggah berkas produk: hanya admin, maks 200 MB, disimpan `storage/products/<acak>.<ext>`, nama asli disimpan di `Product.fileName`.
- `setItemWorkStatus(itemId, "IN_PROGRESS"|"DONE", note?)`.
- Halaman pengaturan menampilkan mode Midtrans (Sandbox/Production) dan URL notifikasi `https://zars.my.id/api/midtrans/notify`.

- [ ] Implementasi; verifikasi tsc/build; uji panel: buat produk digital + unggah berkas, jasa, lihat pesanan sandbox, unduh lampiran brief, set DONE. Commit.

### Task 9: Rilis

- [ ] `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build` lulus.
- [ ] Potret halaman utama, toko, keranjang, pesanan (ID & EN, HP & desktop) untuk pemilik.
- [ ] Setelah pemilik setuju: cadangkan `~/apps/zars.my.id/prisma/zars.db`, rsync kode, `npm ci && npx prisma migrate deploy && npm run build && pm2 reload zars-portfolio`, isi env Midtrans Sandbox, cek situs publik 200.
