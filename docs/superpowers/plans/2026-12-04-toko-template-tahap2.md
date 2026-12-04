# Toko Template Tahap 2 — Mesin Undangan Swalayan: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pembeli membuat undangan pernikahan sendiri di zars.my.id: mengisi draf gratis dengan pratinjau terbatas, membayar, lalu menyunting penuh dan membagikan `zars.my.id/u/<slug>`.

**Architecture:** Model `Invitation` dengan konten JSON yang divalidasi Zod. Status undangan **diturunkan**, tidak disimpan: aktif bila pesanan item-nya `PAID` dan belum lewat masa aktif. Jadi dua jalur lunas (Midtrans dan tandai-lunas manual) tidak perlu kait tambahan. Template berupa komponen React yang sama untuk `/u/<slug>`, demo, dan pratinjau langsung di editor. Akses edit memakai token rahasia; yang disimpan hanya hash-nya.

**Tech Stack:** Next.js 15 App Router, React 19, Prisma 6 + SQLite, Zod 4, Tailwind; tes `node --import tsx --test`.

**Spec:** `docs/superpowers/specs/2026-12-04-toko-template-undangan-design.md` (§6.1–6.4, 6.6, 6.7; ulasan §6.5 = Tahap 3)

## Global Constraints

- Semua teks antarmuka dalam bahasa Indonesia; toko & editor bilingual lewat `dict`/`pick()`; teks tamu di undangan berbahasa Indonesia.
- Alamat undangan `zars.my.id/u/<slug>`; slug `^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$` (3–40), terlarang: awalan `demo-`, dan `admin`, `api`, `edit`, `new`, `baru`.
- Draf: isian terbuka hanya nama mempelai (panggilan + lengkap), tanggal acara utama, foto sampul, warna tema. Pratinjau draf hanya bagian Sampul, Mempelai, Hitung mundur; bagian lain = kartu terkunci "Bayar untuk membuka"; cap **PRATINJAU**.
- Draf tak dibayar dihapus beserta media setelah **14 hari**; masa aktif = `paidAt` + **1 tahun**; media dihapus **30 hari** setelah berakhir (teks dipertahankan).
- Token edit 32 byte acak (hex), simpan SHA-256-nya, bandingkan waktu-konstan.
- Foto: JPG/PNG/WEBP ≤ 5 MB, dikompres di peramban (sisi terpanjang 1600 px, JPG); galeri maks 12; musik MP3 ≤ 8 MB, hanya unggahan pembeli.
- Pembuatan draf dibatasi 5 per jam per IP; ucapan tamu dibatasi per IP, teks biasa (tanpa HTML).
- Draf & undangan tak aktif `noindex`; RSVP hanya untuk pemegang token edit dan admin.
- Undangan PHP `imron-azizah.zars.my.id` tidak disentuh; desainnya di-port, bukan dipindah.

## Review Focus

1. Konten di luar isian draf yang dikirim saat masih DRAF → harus diabaikan server (bukan hanya disembunyikan di UI).
2. `/u/<slug>` draf dibuka orang lain tanpa token → 404, bukan pratinjau.
3. Undangan dibayar dua kali (dua pesanan PENDING untuk undangan yang sama) → checkout kedua mengembalikan pesanan PENDING yang sudah ada.
4. Unggahan melewati batas (foto ke-13, berkas berpura-pura MP3) → ditolak server.
5. Produk undangan masuk keranjang biasa → ditolak `buildOrderItems` (undangan hanya lewat editor).

---

### Task 1: Skema data + konten undangan

**Files:**
- Modify: `zars-portfolio/prisma/schema.prisma` + migrasi `toko_template_tahap2`
- Create: `zars-portfolio/src/invitations/content.ts`, `zars-portfolio/src/invitations/state.ts`
- Modify: `zars-portfolio/src/lib/order-utils.ts` (tolak tipe `INVITATION`)
- Test: `zars-portfolio/tests/invitation-content.test.ts`, `tests/orders.test.ts`

**Interfaces — Produces:**
- Prisma: `Product.templateKey String?`; `OrderItem.invitationId String?` (+ indeks); `model Invitation { id, slug @unique, productId, templateKey, editTokenHash, content String (JSON), disabled Boolean @default(false), activeUntilOverride DateTime?, mediaPurgedAt DateTime?, createdAt, updatedAt }`; `model InvitationWish { id, invitationId (cascade), name, attend ("YA"|"TIDAK"|"RAGU"), count Int, message, hidden Boolean, createdAt }`.
- `invitationContentSchema` (Zod) + `type InvitationContent` + `defaultContent(): InvitationContent`. Bentuknya mengikuti `default_config()` di `~/undangan-imron-azizah/inc/app.php`: `pria`/`wanita` {panggilan, lengkap, keterangan, ayah, ibu}, `acara[]` (nama, tanggal, mulai, selesai, zona WIB|WITA|WIT, tempat, alamat, maps), `kisah` {aktif, judul, bab[≤8]}, `ayat`, `teks`, `hadiah` {rekening[≤4], kado}, `musik` {file, judul, artis}, `foto` {sampul, pria, wanita, galeri[≤12]}, `tema` {utama, latar, tinta}. Semua teks di-trim & dibatasi panjangnya; warna `^#[0-9a-f]{6}$`; URL foto hanya `^/uploads/inv/<id>/[a-z0-9-]+\.(jpg|png|webp)$`.
- `DRAFT_FIELDS` dan `mergeDraft(prev, input): InvitationContent`: hanya menyalin `pria.panggilan/lengkap`, `wanita.panggilan/lengkap`, `acara[0].tanggal`, `foto.sampul`, `tema`; selebihnya dari `prev`.
- `invitationState(inv: { disabled, activeUntilOverride }, paidAt: Date | null, now: Date): "DRAFT" | "ACTIVE" | "EXPIRED" | "DISABLED"` dan `activeUntil(paidAt, override): Date | null`.

- [ ] **Step 1: Tes gagal** (`tests/invitation-content.test.ts`)
  - `defaultContent()` lolos `invitationContentSchema.parse`.
  - Warna `"red"` → gagal; URL foto `https://evil/x.jpg` atau `/uploads/inv/../x.jpg` → gagal; galeri 13 item → gagal.
  - `mergeDraft(defaultContent(), { ...lengkap, kisah: { aktif: true, bab: [x] }, pria: { panggilan: "Budi", ayah: "Pak X" } })` → `pria.panggilan === "Budi"`, `pria.ayah` tetap nilai bawaan, `kisah` tetap bawaan.
  - `invitationState`: paidAt null → DRAFT; paidAt 2026-01-01, now 2026-12-31 → ACTIVE; now 2027-01-02 → EXPIRED; override 2027-06-01, now 2027-02-01 → ACTIVE; disabled → DISABLED.
  - `tests/orders.test.ts`: `buildOrderItems(["p1"], [prod({ type: "INVITATION" })])` → `dropped` berisi `"p1"`.
- [ ] **Step 2:** `npm test` → Expected: FAIL (modul belum ada).
- [ ] **Step 3:** Skema + `npx prisma migrate dev --name toko_template_tahap2`; tulis `content.ts`, `state.ts`; `buildOrderItems` menolak `type === "INVITATION"`.
- [ ] **Step 4:** `npx tsc --noEmit && npm test` → Expected: semua PASS.
- [ ] **Step 5:** Commit `feat(undangan): skema + konten tervalidasi + status turunan`.

### Task 2: Layanan undangan (draf, token, simpan, sapu)

**Files:**
- Create: `zars-portfolio/src/invitations/service.ts`
- Test: `zars-portfolio/tests/invitation-service.test.ts` (DB sementara, pola `tests/notify.test.ts`)

**Interfaces — Produces:**
- `slugError(slug): string | null` (aturan Global Constraints).
- `createDraft({ productId, slug }): Promise<{ id: string; token: string } | { error: string }>`: produk harus aktif, `type === "INVITATION"`, `templateKey` terisi; slug unik; konten = `defaultContent()` dengan nama/tanggal kosong.
- `findEditable(id, token): Promise<(Invitation & { paidAt: Date | null; state }) | null>`: hash + `timingSafeEqual`; `paidAt` dari OrderItem→Order `PAID` terbaru yang ber-`invitationId` ini.
- `saveContent(id, token, raw: unknown): Promise<"ok" | "forbidden" | "invalid">`: DRAFT → `mergeDraft`; ACTIVE → konten penuh; EXPIRED/DISABLED → `forbidden`.
- `rotateToken(invitationId): Promise<string>`.
- `sweepInvitations(now): Promise<{ drafts: number; purged: number }>`: hapus draf berumur > 14 hari tanpa item PAID (beserta folder `public/uploads/inv/<id>`); untuk yang `EXPIRED` > 30 hari dan `mediaPurgedAt` null, hapus folder media lalu isi `mediaPurgedAt`.

- [ ] **Step 1: Tes gagal**
  - `slugError`: `"ab"`, `"Budi-Ani"`, `"demo-klasik"`, `"admin"`, `"-ab"` → galat; `"budi-ani"` → null.
  - `createDraft` slug ganda → `{ error }`; produk `SERVICE` → `{ error }`.
  - `findEditable(id, "salah")` → null; token benar → objek ber-state `DRAFT`.
  - `saveContent` saat DRAFT dengan `kisah.judul` diubah → `"ok"`, tetapi `kisah.judul` di DB tidak berubah, `pria.panggilan` berubah.
  - Setelah membuat Order `PAID` + OrderItem ber-`invitationId`: `saveContent` mengubah `kisah.judul`.
  - `sweepInvitations(now + 15 hari)` → draf tanpa bayar terhapus; yang PAID tetap.
  - `rotateToken` → token lama tak berlaku, token baru berlaku.
- [ ] **Step 2:** `node --import tsx --test tests/invitation-service.test.ts` → Expected: FAIL.
- [ ] **Step 3:** Implementasi `service.ts`.
- [ ] **Step 4:** `npx tsc --noEmit && npm test` → Expected: PASS.
- [ ] **Step 5:** Commit `feat(undangan): layanan draf, token edit, simpan, sapu`.

### Task 3: Unggah media undangan

**Files:**
- Modify: `zars-portfolio/src/lib/file-type.ts` (deteksi `mp3`: `ID3` atau sinkronisasi frame `0xFF 0xE?/0xF?`)
- Create: `zars-portfolio/src/app/api/invitation/upload/route.ts`, `zars-portfolio/src/invitations/media.ts`
- Test: `zars-portfolio/tests/invitation-media.test.ts`

**Interfaces — Produces:**
- `POST /api/invitation/upload` multipart `{ id, token, kind: "photo" | "music", file }` → `{ url }` (201) atau galat 400/403/413/415/429.
- `mediaQuota(state, existing: { photos: number; music: number }, kind): string | null`: DRAFT → hanya 1 foto, tanpa musik; ACTIVE → foto ≤ 16 (galeri 12 + sampul + pria + wanita + 1 cadangan), musik ≤ 1 (unggahan musik baru menggantikan yang lama).
- Simpan ke `public/uploads/inv/<id>/<acak>.<ext>`; batas laju 30/jam per undangan.

- [ ] **Step 1: Tes gagal**: `detectFileType` untuk header `ID3` → `"mp3"`, teks `"ID"` biasa → null; `mediaQuota("DRAFT", { photos: 1, music: 0 }, "photo")` → galat; `("DRAFT", 0, "music")` → galat; `("ACTIVE", { photos: 16 }, "photo")` → galat; `("ACTIVE", { photos: 3 }, "photo")` → null.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi. Route memakai `findEditable`; musik hanya `mp3`; foto hanya jpg/png/webp. `detectImageType` di `uploads.ts` tetap menolak `mp3`.
- [ ] **Step 4:** `npx tsc --noEmit && npm test` → PASS.
- [ ] **Step 5:** Commit `feat(undangan): unggah foto & musik dengan kuota`.

### Task 4: Template `klasik` + halaman `/u/[slug]` + demo

**Files:**
- Create: `zars-portfolio/src/invitations/templates.ts` (registri), `zars-portfolio/src/invitations/templates/klasik/{Klasik.tsx,klasik.css,demo.ts}`, `zars-portfolio/src/app/u/[slug]/page.tsx`, `zars-portfolio/src/app/u/[slug]/not-found.tsx`
- Sumber port: `~/undangan-imron-azizah/inc/view.php`, `assets/invite.css`, `assets/invite.js`

**Interfaces — Produces:**
- `TEMPLATES: Record<string, { name: string; Component: (p: TemplateProps) => JSX.Element; demo: InvitationContent }>`; `TemplateProps = { content: InvitationContent; mode: "draft" | "full"; guest?: string; wishes?: WishDTO[]; invitationId?: string; preview?: boolean }`.
- `/u/demo-<key>` → demo penuh dari `TEMPLATES[key].demo` (data contoh yang jelas rekaan, tanpa foto/nama asli pasangan Imron & Azizah).
- `/u/<slug>`: ACTIVE → penuh + `?to=` nama tamu; DRAFT → 404 (pratinjau hanya di editor); EXPIRED/media dihapus → "Undangan ini telah berakhir"; DISABLED → 404. Metadata `robots: noindex` kecuali ACTIVE.

- [ ] **Step 1:** Port bagian Sampul (buka undangan), Salam + ayat, Mempelai, Kisah, Tanggal + hitung mundur + kalender, Acara (peta), Galeri, Hadiah (salin rekening), Ucapan (Task 5 mengisi), Penutup, pemutar musik; tema dari `content.tema` sebagai variabel CSS; CSS dibatasi di bawah `.inv-klasik`.
- [ ] **Step 2:** Mode `draft`: hanya Sampul, Mempelai, Hitung mundur; bagian lain diganti kartu terkunci "Bayar untuk membuka"; cap PRATINJAU di tiap bagian.
- [ ] **Step 3:** Uji peramban (Firefox headless, port 3100, ukuran 390×844): `/u/demo-klasik` tampil, tombol buka berfungsi, hitung mundur berjalan; potret dibandingkan dengan undangan PHP; `/u/tidak-ada` → 404.
- [ ] **Step 4:** `npx tsc --noEmit && npx next lint && npm test` → PASS.
- [ ] **Step 5:** Commit `feat(undangan): template klasik, halaman /u/[slug], demo`.

### Task 5: RSVP & ucapan tamu

**Files:**
- Create: `zars-portfolio/src/app/actions/wish.ts`, `zars-portfolio/src/invitations/wishes.ts`
- Modify: `Klasik.tsx` (formulir + daftar ucapan)
- Test: `zars-portfolio/tests/invitation-wishes.test.ts`

**Interfaces — Produces:**
- `wishSchema` (nama 2–60, attend enum, count 1–10, ucapan ≤ 500, honeypot `website` harus kosong).
- `sendWish(slug, input)`: hanya undangan ACTIVE; batas laju 5 per 10 menit per IP+slug.
- `listWishes(invitationId, { includeHidden })`, `setWishHidden(id, token, wishId, hidden)`, `wishesCsv(rows): string` (kolom: waktu, nama, kehadiran, jumlah, ucapan; kutip ganda di-escape; sel diawali `=`, `+`, `-`, `@` diberi awalan `'`).

- [ ] **Step 1: Tes gagal**: skema menolak honeypot terisi & ucapan 501 karakter; `sendWish` ke undangan DRAFT → ditolak; `wishesCsv` dengan `=HYPERLINK(...)` → sel diawali `'`; `listWishes` publik tak memuat yang `hidden`.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi; ucapan dirender sebagai teks React (tanpa `dangerouslySetInnerHTML`).
- [ ] **Step 4:** `npm test` → PASS; uji peramban kirim ucapan di undangan aktif.
- [ ] **Step 5:** Commit `feat(undangan): RSVP & ucapan tamu`.

### Task 6: Buat draf + editor dengan pratinjau langsung

**Files:**
- Create: `zars-portfolio/src/app/actions/invitation.ts`, `zars-portfolio/src/app/undangan/baru/page.tsx`, `zars-portfolio/src/app/undangan/edit/[id]/page.tsx`, `zars-portfolio/src/components/invitation/{Editor.tsx,sections/*.tsx,PhotoInput.tsx}`
- Modify: `src/app/shop/[slug]/page.tsx` (produk `INVITATION`: tombol **Coba isi gratis** + **Lihat demo** `/u/demo-<templateKey>`), `src/lib/i18n.ts`

**Interfaces — Consumes:** `createDraft`, `findEditable`, `saveContent`, `sweepInvitations` (Task 2), `TEMPLATES` (Task 4), unggah (Task 3).
**Produces:**
- Action `startDraft(productId, slug)`: batas laju 5/jam/IP; panggil `sweepInvitations` paling sering sekali per jam; redirect ke `/undangan/edit/<id>?k=<token>`.
- Action `checkSlug(slug): { ok: boolean; message?: string }` (dipakai saat mengetik, debounce 400 ms).
- Action `saveInvitation(id, token, content)` → `"ok" | "forbidden" | "invalid"`.
- Editor: formulir per bagian di kiri, pratinjau `TEMPLATES[key].Component` di kanan (HP: tombol buka/tutup pratinjau). Simpan otomatis 800 ms setelah berhenti mengetik, dengan indikator "Tersimpan". DRAFT: hanya isian draf + kartu "Bayar & Tayangkan". Foto dikompres di peramban (kanvas, sisi terpanjang 1600 px, JPG 0.82) sebelum unggah. Halaman editor `noindex` dan `referrer: no-referrer`; tautan edit bisa disalin.

- [ ] **Step 1:** Implementasi.
- [ ] **Step 2:** Uji peramban: produk undangan → Coba isi → slug terpakai ditolak → draf terbuat → isi nama + tanggal + unggah sampul → pratinjau berubah tanpa memuat ulang → muat ulang halaman, isian tetap. Kirim langsung `saveInvitation` dengan `kisah` saat DRAF → DB tak berubah (Review Focus 1). `/u/<slug>` draf tanpa token → 404 (Review Focus 2).
- [ ] **Step 3:** `npx tsc --noEmit && npx next lint && npm test` → PASS.
- [ ] **Step 4:** Commit `feat(undangan): buat draf + editor dengan pratinjau langsung`.

### Task 7: Bayar & Tayangkan + varian Custom

**Files:**
- Modify: `zars-portfolio/src/app/actions/checkout.ts` (ekstrak `placeOrder(items, total, buyer, lang)` yang dipakai bersama), `src/app/actions/invitation.ts` (`checkoutInvitation`), `src/app/order/[code]/page.tsx`, `src/lib/i18n.ts`
- Test: `zars-portfolio/tests/invitation-service.test.ts`

**Interfaces — Produces:**
- `checkoutInvitation({ id, token, variant, name, email, whatsapp })` → sama dengan `CheckoutResult`. Item: `type "INVITATION"`, `invitationId`, harga sesuai varian dari DB; CUSTOM → `workStatus "WAITING_BRIEF"`. Bila undangan sudah punya pesanan `PENDING` → kembalikan `orderUrl` pesanan itu. Bila sudah ACTIVE → galat.
- Halaman pesanan: item undangan `PAID` → tombol **Buka editor** lewat action `issueEditLink(orderCode, accessToken, itemId)` yang memutar token dan mengarahkan ke editor (sekaligus jalan pemulihan bila tautan edit hilang); CUSTOM memakai alur brief yang sudah ada.

- [ ] **Step 1: Tes gagal**: `checkoutInvitation` dua kali → kode pesanan sama (Review Focus 3); setelah Order `PAID` → `invitationState` ACTIVE dan `checkoutInvitation` ditolak; CUSTOM → item `WAITING_BRIEF` dengan harga `customPrice`.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi; izinkan `customPrice` untuk `INVITATION` di `productSchema`.
- [ ] **Step 4:** Uji peramban: draf → Bayar & Tayangkan (transfer manual) → admin Tandai lunas → `/u/<slug>` publik penuh → editor penuh terbuka.
- [ ] **Step 5:** `npm test` → PASS; commit `feat(undangan): bayar & tayangkan + varian custom`.

### Task 8: Bagikan + daftar tamu di editor

**Files:**
- Create: `zars-portfolio/src/components/invitation/{ShareTools.tsx,GuestBook.tsx}`, `zars-portfolio/src/app/api/invitation/wishes.csv/route.ts`

**Interfaces — Produces:**
- `shareLink(base, slug, guest): string` (nama tamu di-`encodeURIComponent`) dan `waMessage(template, { nama, mempelai, tanggal, link })` mengikuti `situs.pesanWA` PHP; ditaruh di `src/invitations/share.ts`.
- `GET /api/invitation/wishes.csv?id=&k=` → CSV (`wishesCsv`), hanya pemegang token.
- Editor ACTIVE: pembuat tautan per tamu + tombol WhatsApp; daftar RSVP (jumlah hadir) + sembunyikan ucapan + unduh CSV.

- [ ] **Step 1: Tes gagal** (`tests/invitation-share.test.ts`): `shareLink("https://zars.my.id", "budi-ani", "Pak Joko & Kel.")` → `.../u/budi-ani?to=Pak%20Joko%20%26%20Kel.`; `waMessage` mengganti keempat penanda.
- [ ] **Step 2–4:** FAIL → implementasi → `npm test` PASS; uji peramban unduh CSV tanpa token → 403.
- [ ] **Step 5:** Commit `feat(undangan): bagikan per tamu + buku tamu`.

### Task 9: Admin — produk undangan + menu Undangan

**Files:**
- Modify: `zars-portfolio/src/lib/validators.ts` (tipe `INVITATION`; `templateKey` wajib bila INVITATION dan harus ada di `TEMPLATES`), `src/components/admin/ProductForm.tsx`, `src/app/admin/(panel)/orders/[id]/page.tsx`
- Create: `zars-portfolio/src/app/admin/(panel)/invitations/page.tsx`, `zars-portfolio/src/app/admin/_actions/invitations.ts`; tautan di menu samping admin
- Test: `tests/validators.test.ts`

**Interfaces — Produces:**
- Formulir produk: jenis ketiga "Undangan" → pilihan `templateKey` dari registri; kategori otomatis `undangan`; `demoUrl` otomatis `/u/demo-<key>` bila kosong.
- Menu **Undangan**: daftar (slug, status turunan, aktif sampai, pembeli, jumlah RSVP); aksi `setDisabled(id, bool)`, `extendInvitation(id, months)` (mengisi `activeUntilOverride`), `setTemplate(id, key)` (untuk pesanan Custom).

- [ ] **Step 1: Tes gagal**: `productSchema` INVITATION tanpa `templateKey` → galat di `templateKey`; `templateKey: "tak-ada"` → galat; `"klasik"` → lolos dengan `category "undangan"`.
- [ ] **Step 2–4:** FAIL → implementasi → `npx tsc --noEmit && npm test` PASS; uji peramban: buat produk undangan "Undangan Klasik", nonaktifkan undangan uji → `/u/<slug>` 404, aktifkan lagi → tampil.
- [ ] **Step 5:** Commit `feat(admin): produk undangan + menu Undangan`.

### Task 10: Pasang (hanya setelah pemilik bilang "pasang")

- [ ] Cadangkan DB produksi (`sqlite3 .backup` ke `~/apps/backup/zars-<ts>/`), `rsync` sesuai pola Tahap 1, `npx prisma migrate deploy`, `npm run build`, `pm2 reload zars-portfolio`.
- [ ] Verifikasi: `/u/demo-klasik` 200, `/shop` 200, log galat PM2 kosong.
