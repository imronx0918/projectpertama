import { test } from "node:test";
import assert from "node:assert/strict";
import { categorySchema, projectSchema, skillSchema } from "../src/lib/validators";

const baseProject = {
  title: "Logo Kedai", slug: "logo-kedai", categoryId: "c1", summary: "Ringkasan sepuluh huruf",
  description: "Deskripsi yang panjangnya lebih dari dua puluh huruf.", thumbnail: "", techStack: "Illustrator",
  demoUrl: "", repoUrl: "", sortOrder: "0",
};

test("projectSchema: EN kosong → null, galeri JSON & video YouTube diterima", () => {
  const r = projectSchema.parse({ ...baseProject, titleEn: "", summaryEn: " Coffee logo ", gallery: '["/uploads/projects/a.webp"]', videoUrl: "https://youtu.be/abc123XYZ_-" });
  assert.equal(r.titleEn, null);
  assert.equal(r.summaryEn, "Coffee logo");
  assert.equal(r.gallery, '["/uploads/projects/a.webp"]');
  assert.equal(r.videoUrl, "https://youtu.be/abc123XYZ_-");
});

test("projectSchema: video bukan YouTube & galeri path asing ditolak", () => {
  assert.equal(projectSchema.safeParse({ ...baseProject, videoUrl: "https://evil.com/v" }).success, false);
  assert.equal(projectSchema.safeParse({ ...baseProject, gallery: '["javascript:alert(1)"]' }).success, false);
  assert.equal(projectSchema.safeParse({ ...baseProject, categoryId: "" }).success, false);
});

test("projectSchema: galeri kosong/tak diisi → '[]', maksimal 12", () => {
  assert.equal(projectSchema.parse(baseProject).gallery, "[]");
  const many = JSON.stringify(Array.from({ length: 13 }, (_, i) => `/uploads/projects/${i}.jpg`));
  assert.equal(projectSchema.safeParse({ ...baseProject, gallery: many }).success, false);
});

test("skillSchema: categoryId wajib", () => {
  assert.equal(skillSchema.safeParse({ name: "Premiere", categoryId: "", level: "Expert", sortOrder: "0" }).success, false);
  assert.equal(skillSchema.parse({ name: "Premiere", categoryId: "c2", level: "Expert", sortOrder: "0" }).categoryId, "c2");
});

test("categorySchema: slug dibentuk dari nama bila kosong, kind valid", () => {
  const r = categorySchema.parse({ kind: "PROJECT", name: "Editing Video", nameEn: "", slug: "", sortOrder: "1" });
  assert.equal(r.slug, "editing-video");
  assert.equal(r.nameEn, null);
  assert.equal(categorySchema.safeParse({ kind: "X", name: "A", slug: "", sortOrder: "0" }).success, false);
});

import { productSchema } from "../src/lib/validators";

const baseProduct = {
  type: "DIGITAL", slug: "template-feed", title: "Template Feed", summary: "Ringkasan produk", description: "Deskripsi produk yang cukup panjang.",
  price: "49000", thumbnail: "", gallery: "[]", sortOrder: "0",
};

test("productSchema: harga bulat rupiah ≥ 1000; EN opsional; aktif dari checkbox", () => {
  const r = productSchema.parse({ ...baseProduct, titleEn: "", isActive: "on" });
  assert.equal(r.price, 49000);
  assert.equal(r.titleEn, null);
  assert.equal(r.isActive, true);
  assert.equal(r.deliveryDays, null);
  assert.equal(productSchema.safeParse({ ...baseProduct, price: "500" }).success, false);
  assert.equal(productSchema.safeParse({ ...baseProduct, price: "49000.5" }).success, false);
});

test("productSchema: jasa wajib estimasi hari 1–365; tipe lain ditolak", () => {
  assert.equal(productSchema.safeParse({ ...baseProduct, type: "SERVICE", deliveryDays: "" }).success, false);
  assert.equal(productSchema.parse({ ...baseProduct, type: "SERVICE", deliveryDays: "5" }).deliveryDays, 5);
  assert.equal(productSchema.safeParse({ ...baseProduct, type: "FISIK" }).success, false);
});

test("productSchema: customPrice harus lebih mahal dari harga template", () => {
  const r = productSchema.safeParse({ ...baseProduct, price: "150000", customPrice: "100000" });
  assert.equal(r.success, false);
  assert.ok(r.error!.issues.some((i) => i.path[0] === "customPrice"));
  assert.equal(productSchema.parse({ ...baseProduct, type: "SERVICE", deliveryDays: "5", price: "150000", customPrice: "750000" }).customPrice, 750000);
});

test("productSchema: customPrice kosong → null; kategori bawaan lainnya; demoUrl javascript: ditolak", () => {
  const ok = productSchema.parse({ ...baseProduct, customPrice: "" });
  assert.equal(ok.customPrice, null);
  assert.equal(ok.category, "lainnya");
  assert.equal(productSchema.parse({ ...baseProduct, category: "undangan" }).category, "undangan");
  assert.equal(productSchema.safeParse({ ...baseProduct, category: "ngawur" }).success, false);
  assert.equal(productSchema.safeParse({ ...baseProduct, demoUrl: "javascript:alert(1)" }).success, false);
});

test("productSchema: harga custom hanya untuk jasa (produk digital tidak punya versi custom)", () => {
  const r = productSchema.safeParse({ ...baseProduct, type: "DIGITAL", price: "49000", customPrice: "150000" });
  assert.equal(r.success, false);
  assert.ok(r.error!.issues.some((i) => i.path[0] === "customPrice"));
  assert.equal(productSchema.parse({ ...baseProduct, type: "SERVICE", deliveryDays: "5", price: "49000", customPrice: "150000" }).customPrice, 150000);
});

test("productSchema: undangan wajib templateKey terdaftar; kategori & demo otomatis; custom boleh", () => {
  const inv = { ...baseProduct, type: "INVITATION", price: "99000" };
  const a = productSchema.safeParse(inv);
  assert.equal(a.success, false);
  assert.ok(a.error!.issues.some((i) => i.path[0] === "templateKey"));
  assert.equal(productSchema.safeParse({ ...inv, templateKey: "tak-ada" }).success, false);
  const ok = productSchema.parse({ ...inv, templateKey: "klasik", customPrice: "499000", category: "lainnya" });
  assert.equal(ok.category, "undangan");
  assert.equal(ok.demoUrl, "/u/demo-klasik");
  assert.equal(ok.customPrice, 499000);
  assert.equal(productSchema.parse({ ...baseProduct }).templateKey, null, "produk biasa: templateKey null");
});

test("productSchema: harga Paket Hemat undangan harus lebih murah dari Terima Beres; produk lain → null", () => {
  const inv = { ...baseProduct, type: "INVITATION", templateKey: "klasik", price: "120000", customPrice: "250000" };
  assert.equal(productSchema.parse({ ...inv, priceHemat: "75000" }).priceHemat, 75000);
  assert.equal(productSchema.parse({ ...inv, priceHemat: "" }).priceHemat, null);
  const r = productSchema.safeParse({ ...inv, priceHemat: "130000" });
  assert.ok(r.error!.issues.some((i) => i.path[0] === "priceHemat"));
  assert.equal(productSchema.parse({ ...baseProduct, priceHemat: "5000" }).priceHemat, null);
});

test("addonSchema: harga wajib ≥ 1.000; centang aktif/selamanya", async () => {
  const { addonSchema } = await import("../src/lib/validators");
  const ok = addonSchema.parse({ name: "Layanan Kilat", nameEn: "", price: "35000", isActive: "on", sortOrder: "1" });
  assert.deepEqual([ok.price, ok.isActive, ok.forever], [35000, true, false]);
  assert.equal(addonSchema.safeParse({ name: "X", price: "500" }).success, false);
});
