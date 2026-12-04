# Toko Template — Tahap 1: Kategori, Varian Template/Custom, Demo, Bayar Manual — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produk toko punya kategori, tautan demo, dan pilihan harga Template/Custom; pembeli bisa checkout dengan transfer manual yang dikonfirmasi admin selama Midtrans belum aktif.

**Architecture:** Tambah kolom di `Product`/`OrderItem`/`Order`/`Profile` (satu migrasi Prisma). Keranjang tetap daftar string di localStorage, kini berbentuk kunci `productId` atau `productId:custom`; harga tetap dihitung ulang dari DB di `buildOrderItems`. Checkout tanpa `MIDTRANS_SERVER_KEY` membuat pesanan `paymentMethod=MANUAL`; admin menandai lunas lewat fungsi `markOrderPaidManual` di `src/lib/orders.ts`.

**Tech Stack:** Next.js 15 App Router, React 19, Prisma 6 + SQLite, Zod 4, Tailwind 3, tes `node --test` + tsx.

**Spec:** `docs/superpowers/specs/2026-12-04-toko-template-undangan-design.md` (§6.1, §6.6 Pesanan/Produk, §8 instruksi transfer manual). Tahap 2 (mesin undangan) dan 3 (ulasan) = rencana terpisah.

Semua path relatif ke `zars-portfolio/`. Perintah dijalankan dari `~/projectpertama/zars-portfolio`.

## Global Constraints

- Teks UI publik bilingual lewat `dict[lang]` (`src/lib/i18n.ts`), isian konten lewat `pick()`; admin berbahasa Indonesia.
- Harga = rupiah bulat (Int). `customPrice` ≥ 1000 bila diisi dan harus > `price`.
- Kategori tetap: `undangan`, `lembaga`, `toko`, `lainnya` (bawaan `lainnya`).
- `demoUrl` hanya `http(s)://` (pakai `optionalUrl` yang ada) — tidak boleh `javascript:`.
- Tidak menambah dependensi. Tidak `db:seed` di produksi. Deploy hanya setelah pemilik bilang "pasang".
- Pesanan `PAID` tidak pernah diubah lagi (aturan yang sudah ada di `pullStatus`).

## Review Focus

1. Keranjang lama berisi id polos (tanpa `:custom`) dari pengunjung sebelumnya tetap terbaca sebagai varian Template.
2. `customPrice` dihapus admin setelah pembeli memasukkan varian Custom → item dibuang (`dropped`), tidak ditagih harga Template diam-diam.
3. Tandai lunas manual dua kali, atau pada pesanan `EXPIRED`/`FAILED`/`PAID` → ditolak, `paidAt` tidak tertimpa.
4. Pesanan `MANUAL` tidak memanggil Midtrans (`refreshOrder`, `OrderActions`) walau kunci Midtrans kelak diisi.
5. Produk yang sama dua varian (Template dan Custom) di keranjang = dua item terpisah, bukan dedupe jadi satu.

---

### Task 1: Skema data + DTO

**Files:**
- Modify: `prisma/schema.prisma` (model `Product`, `OrderItem`, `Order`, `Profile`)
- Create: migrasi via `npx prisma migrate dev --name toko_template_tahap1`
- Modify: `src/lib/types.ts` (`ProductDTO`, `ProfileDTO`), `src/lib/data.ts` (`toProductDTO`), `src/lib/fallback.ts` (produk/profil contoh), `src/lib/constants.ts`

**Interfaces:**
- Produces:
  - `Product.category String @default("lainnya")`, `Product.demoUrl String?`, `Product.customPrice Int?`
  - `OrderItem.variant String @default("TEMPLATE")` (`TEMPLATE` | `CUSTOM`)
  - `Order.paymentMethod String @default("MIDTRANS")` (`MIDTRANS` | `MANUAL`)
  - `Profile.paymentInfo String?`, `Profile.paymentInfoEn String?`
  - `ProductDTO` + `category: string; demoUrl: string | null; customPrice: number | null`
  - `ProfileDTO` + `paymentInfo: string | null; paymentInfoEn: string | null`
  - `PRODUCT_CATEGORIES = ["undangan", "lembaga", "toko", "lainnya"] as const` dan `type ProductCategory` di `constants.ts`

- [ ] **Step 1:** Tambah kolom di atas ke `schema.prisma`; jalankan `npx prisma migrate dev --name toko_template_tahap1`. Expected: migrasi baru di `prisma/migrations/`, `prisma generate` sukses.
- [ ] **Step 2:** Perbarui `ProductDTO`/`ProfileDTO`, `toProductDTO` (salin 3 kolom), fallback (isi `category: "lainnya", demoUrl: null, customPrice: null`, `paymentInfo: null, paymentInfoEn: null`), konstanta kategori.
- [ ] **Step 3:** Run `npx tsc --noEmit && npm test`. Expected: tanpa galat tipe; semua tes lulus (38).
- [ ] **Step 4:** Commit `feat(toko): kolom kategori, demo, harga custom, metode bayar, info transfer`.

### Task 2: Kunci keranjang bervarian + `buildOrderItems`

**Files:**
- Modify: `src/lib/order-utils.ts`, `src/lib/cart.ts`
- Test: `tests/orders.test.ts`

**Interfaces:**
- Consumes: `Product.customPrice`, `OrderItem.variant` (Task 1)
- Produces:
  - `type Variant = "TEMPLATE" | "CUSTOM"`
  - `cartKey(productId: string, variant: Variant): string` → `id` atau `id:custom`
  - `parseCartKey(key: string): { productId: string; variant: Variant }` (sufiks tak dikenal → TEMPLATE dengan productId utuh sebelum `:`)
  - `buildOrderItems(keys: string[], products)` → `items: DraftItem[]` dengan `DraftItem = { productId; type; title; price; variant }`, `dropped: string[]` berisi **kunci**; `ProductLike` + `customPrice: number | null`
  - Custom: `price = customPrice`, `title = "<judul> (Custom)"`; custom tanpa `customPrice` → dropped.
- `src/lib/cart.ts` tetap menyimpan string; `has/add/remove` menerima kunci (tidak ada perubahan perilaku selain nama parameter).

- [ ] **Step 1: Tes gagal dulu** di `tests/orders.test.ts` (ubah helper `prod` agar menerima `customPrice`):

```ts
test("buildOrderItems: varian custom memakai customPrice dan judul bertanda", () => {
  const r = buildOrderItems(["a", "a:custom"], [prod("a", 150000, true, "SERVICE", 750000)]);
  assert.deepEqual(r.items.map((i) => [i.variant, i.price, i.title]), [["TEMPLATE", 150000, "P a"], ["CUSTOM", 750000, "P a (Custom)"]]);
  assert.equal(r.total, 900000);
});
test("buildOrderItems: custom tanpa customPrice dibuang, bukan ditagih harga template", () => {
  const r = buildOrderItems(["a:custom"], [prod("a", 150000)]);
  assert.deepEqual(r.items, []);
  assert.deepEqual(r.dropped, ["a:custom"]);
});
test("parseCartKey/cartKey: id polos lama = TEMPLATE; bolak-balik konsisten", () => {
  assert.deepEqual(parseCartKey("abc"), { productId: "abc", variant: "TEMPLATE" });
  assert.deepEqual(parseCartKey(cartKey("abc", "CUSTOM")), { productId: "abc", variant: "CUSTOM" });
  assert.equal(cartKey("abc", "TEMPLATE"), "abc");
});
```
Tes lama tetap berlaku (id polos).
- [ ] **Step 2:** Run `node --import tsx --test tests/orders.test.ts`. Expected: FAIL (`parseCartKey` tidak diekspor / `variant` undefined).
- [ ] **Step 3:** Implementasikan di `order-utils.ts` (dedupe per kunci, bukan per productId).
- [ ] **Step 4:** Run tes yang sama. Expected: PASS semua.
- [ ] **Step 5:** Commit `feat(toko): kunci keranjang bervarian Template/Custom`.

### Task 3: Bayar manual — tandai lunas

**Files:**
- Modify: `src/lib/orders.ts`, `src/app/actions/order.ts`, `src/app/admin/_actions/orders.ts`
- Test: `tests/notify.test.ts` (pakai DB sementara yang sudah ada di file itu)

**Interfaces:**
- Consumes: `Order.paymentMethod` (Task 1)
- Produces:
  - `markOrderPaidManual(orderId: string, note: string): Promise<"ok" | "not_pending">` di `orders.ts` — `updateMany where {id, status: "PENDING"}` → `status: "PAID", paidAt: now, paymentType: "manual", adminNote: <catatan digabung>`; `count === 0` → `"not_pending"`.
  - Server action admin `markPaidManual(orderId: string, note: string): Promise<ActionState>` (wajib `requireAdmin`, `revalidatePath` halaman pesanan admin).
  - `refreshOrder` melewati Midtrans bila `order.paymentMethod === "MANUAL"`.

- [ ] **Step 1: Tes gagal dulu:**

```ts
test("markOrderPaidManual: PENDING → PAID sekali; kedua kali ditolak, paidAt tetap", async () => {
  const o = await prisma.order.create({ data: { code: "ZRS-261204-MANU", total: 50000, buyerName: "Uji", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "m".repeat(64), paymentMethod: "MANUAL" } });
  assert.equal(await markOrderPaidManual(o.id, "BCA 4/12"), "ok");
  const first = await prisma.order.findUniqueOrThrow({ where: { id: o.id } });
  assert.equal(first.status, "PAID");
  assert.equal(first.paymentType, "manual");
  assert.equal(await markOrderPaidManual(o.id, "lagi"), "not_pending");
  assert.deepEqual((await prisma.order.findUniqueOrThrow({ where: { id: o.id } })).paidAt, first.paidAt);
});
test("markOrderPaidManual: pesanan EXPIRED tidak bisa ditandai lunas", async () => {
  const o = await prisma.order.create({ data: { code: "ZRS-261204-EXPD", total: 1, buyerName: "U", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "e".repeat(64), status: "EXPIRED" } });
  assert.equal(await markOrderPaidManual(o.id, ""), "not_pending");
});
```
- [ ] **Step 2:** Run `node --import tsx --test tests/notify.test.ts`. Expected: FAIL (`markOrderPaidManual` tidak ada).
- [ ] **Step 3:** Implementasikan fungsi, action admin, dan pengecualian `MANUAL` di `refreshOrder`.
- [ ] **Step 4:** Run tes yang sama. Expected: PASS.
- [ ] **Step 5:** Commit `feat(toko): tandai lunas manual untuk pesanan transfer`.

### Task 4: Checkout manual + halaman pesanan

**Files:**
- Modify: `src/app/actions/checkout.ts`, `src/components/shop/CartView.tsx`, `src/app/cart/page.tsx` (bila perlu meneruskan data), `src/app/order/[code]/page.tsx`, `src/lib/i18n.ts`

**Interfaces:**
- Consumes: `buildOrderItems`/`parseCartKey` (Task 2), `Order.paymentMethod`, `Profile.paymentInfo` (Task 1)
- Produces:
  - `checkout({ keys, name, email, whatsapp })` (ganti `ids` → `keys`, tetap ≤ 30); item dibuat dengan `variant`.
  - `CheckoutResult` tambah `{ ok: true; manual: true; orderUrl: string }`. Tanpa `MIDTRANS_SERVER_KEY` → order `paymentMethod: "MANUAL"`, tanpa Snap. Dengan kunci → alur Snap lama tak berubah.
  - Halaman pesanan `PENDING` + `MANUAL`: kotak instruksi transfer dari `pick(profile, "paymentInfo", lang)` (kosong → teks "hubungi kami"), nominal tepat `order.total`, tombol WhatsApp "Konfirmasi pembayaran" berisi kode pesanan; `OrderActions` (Snap) tidak dirender.
  - String i18n baru (ID/EN) di `dict.cart` / `dict.order`: `manualTitle`, `manualHint`, `confirmWa`, `noPaymentInfo`, label varian `template`/`custom`.

- [ ] **Step 1:** Ubah `checkout` + `CartView` (kirim kunci, tampilkan label varian dan harga per varian, hasil `manual` → `router.push(orderUrl)` tanpa Snap; Snap.js tidak dimuat bila `clientKey` kosong — perilaku lama).
- [ ] **Step 2:** Halaman pesanan sesuai Interfaces.
- [ ] **Step 3:** Run `npx tsc --noEmit && npx next lint --quiet && npm test`. Expected: bersih, semua lulus.
- [ ] **Step 4: Uji peramban (Firefox headless, server dev port 3100, DB dev):** tambah produk ke keranjang → checkout → diarahkan ke halaman pesanan berisi instruksi transfer + tombol WhatsApp; di admin pesanan → **Tandai lunas** → halaman pembeli berstatus Lunas. Expected: semua langkah sesuai.
- [ ] **Step 5:** Commit `feat(toko): checkout transfer manual + instruksi di halaman pesanan`.

### Task 5: Admin — formulir produk, profil, tombol tandai lunas

**Files:**
- Modify: `src/lib/validators.ts` (`productSchema`, `profileSchema`), `src/components/admin/ProductForm.tsx`, `src/app/admin/_actions/products.ts`, `src/components/admin/ProfileForm.tsx`, `src/app/admin/(panel)/orders/[id]/page.tsx`, `src/app/admin/(panel)/orders/page.tsx` (lencana "Manual")
- Create: `src/components/admin/MarkPaidForm.tsx`
- Test: `tests/validators.test.ts`

**Interfaces:**
- Consumes: `PRODUCT_CATEGORIES` (Task 1), `markPaidManual` (Task 3)
- Produces: `productSchema` + `category: z.enum(PRODUCT_CATEGORIES)` (bawaan `lainnya`), `demoUrl: optionalUrl`, `customPrice` (kosong → null; int 1000–100.000.000; refine `customPrice > price`, path `customPrice`); `profileSchema` + `paymentInfo`/`paymentInfoEn` (`en(1000)`).

- [ ] **Step 1: Tes gagal dulu** di `tests/validators.test.ts`:

```ts
test("productSchema: customPrice harus lebih mahal dari harga template", () => {
  const r = productSchema.safeParse({ ...baseProduct, price: "150000", customPrice: "100000" });
  assert.equal(r.success, false);
  assert.ok(r.error!.issues.some((i) => i.path[0] === "customPrice"));
});
test("productSchema: customPrice kosong → null; kategori bawaan lainnya; demoUrl javascript: ditolak", () => {
  const ok = productSchema.parse({ ...baseProduct, customPrice: "" });
  assert.equal(ok.customPrice, null);
  assert.equal(ok.category, "lainnya");
  assert.equal(productSchema.safeParse({ ...baseProduct, demoUrl: "javascript:alert(1)" }).success, false);
});
```
(`baseProduct` = objek produk sah minimal; tambahkan di berkas tes bila belum ada.)
- [ ] **Step 2:** Run `node --import tsx --test tests/validators.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Ubah skema; tambah isian di `ProductForm` (pilihan kategori, URL demo, harga custom + keterangan "kosongkan bila tidak ada versi custom") dan `ProfileForm` (instruksi transfer ID/EN); `saveProduct` menyimpan kolom baru; `MarkPaidForm` (catatan + tombol, konfirmasi `window.confirm`) tampil di detail pesanan bila `PENDING`; lencana metode bayar di daftar & detail pesanan.
- [ ] **Step 4:** Run `node --import tsx --test tests/validators.test.ts && npx tsc --noEmit`. Expected: PASS, bersih.
- [ ] **Step 5:** Commit `feat(admin): kategori, demo, harga custom, info transfer, tandai lunas`.

### Task 6: Etalase — tab kategori, demo, pilihan varian

**Files:**
- Modify: `src/components/shop/ShopGrid.tsx`, `src/components/shop/ProductCard.tsx`, `src/components/shop/AddToCart.tsx`, `src/app/shop/[slug]/page.tsx`, `src/lib/i18n.ts`

**Interfaces:**
- Consumes: `ProductDTO.category/demoUrl/customPrice`, `cartKey` (Task 2)
- Produces:
  - `ShopGrid`: tab = **Semua** + kategori yang punya produk (label dari `dict.shop.categories[key]`), menggantikan tab Digital/Jasa.
  - `ProductCard`: harga "Mulai Rp…" bila ada `customPrice`; tombol **Lihat demo** (tab baru, `rel="noopener noreferrer"`) bila `demoUrl`; tombol keranjang menambah varian Template.
  - Halaman produk: pilihan radio **Template** / **Custom** (hanya bila `customPrice`), harga mengikuti pilihan; `AddToCart({ id, variant, t })` memakai `cartKey`; tombol **Lihat demo**.
  - i18n ID/EN: `categories.{undangan,lembaga,toko,lainnya}`, `from`, `viewDemo`, `variantTemplate`, `variantCustom`, `variantHint`.

- [ ] **Step 1:** Implementasikan sesuai Interfaces.
- [ ] **Step 2:** Run `npx tsc --noEmit && npx next lint --quiet && npm test`. Expected: bersih, semua lulus.
- [ ] **Step 3: Uji peramban (Firefox headless, dev port 3100):** buat produk ber-`customPrice` + `demoUrl` di admin dev → di `/shop` tab kategori muncul, kartu "Mulai", tombol demo menuju URL; di halaman produk pilih **Custom** → keranjang berisi item "(Custom)" harga custom; tambah juga **Template** → dua item. Expected: sesuai.
- [ ] **Step 4:** Commit `feat(toko): tab kategori, tombol demo, pilihan Template/Custom`.

### Task 7: Pasang (hanya setelah pemilik bilang "pasang")

- [ ] Cadangkan DB produksi, rsync, `npx prisma migrate deploy`, `npm run build`, `pm2 reload zars-portfolio` (perintah di memori proyek).
- [ ] Cek `/`, `/shop`, `/cart`, `/admin/login` = 200; produk lama tampil di kategori **Lainnya**.
