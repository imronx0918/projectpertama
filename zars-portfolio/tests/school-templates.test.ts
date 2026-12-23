import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSchoolOrderMessage, formatRupiahShort, isSchoolDemoSlug, priceFor, starterSchoolTemplates, SCHOOL_DEMO_SLUGS } from "../src/lib/school-templates";
import { schoolTemplateSchema } from "../src/lib/validators";

test("formatRupiahShort: juta & ribu ringkas", () => {
  assert.equal(formatRupiahShort(1_500_000), "Rp1,5 jt");
  assert.equal(formatRupiahShort(4_500_000), "Rp4,5 jt");
  assert.equal(formatRupiahShort(650_000), "Rp650 rb");
  assert.equal(formatRupiahShort(1_750_000), "Rp1,75 jt");
});

test("priceFor: sesuai skema", () => {
  const t = { oneTimePrice: 2_800_000, annualPrice: 1_100_000 };
  assert.equal(priceFor(t, "ONE_TIME"), 2_800_000);
  assert.equal(priceFor(t, "ANNUAL"), 1_100_000);
});

test("buildSchoolOrderMessage: memuat template, skema, harga, dan data pemesan", () => {
  const msg = buildSchoolOrderMessage({
    templateName: "Cendekia Modern",
    scheme: "ANNUAL",
    price: 1_100_000,
    buyerName: "  Drs. Ahmad Fauzi ",
    position: "Kepala Sekolah",
    institution: "SMK Negeri 9 Sukamaju",
  });
  assert.match(msg, /Template: Cendekia Modern/);
  assert.match(msg, /Skema bayar: Langganan Tahunan \(Hemat Awal\)/);
  assert.match(msg, /Harga: Rp1\.100\.000 \(per tahun\)/);
  assert.match(msg, /Nama: Drs\. Ahmad Fauzi\n/);
  assert.match(msg, /Sekolah\/Yayasan: SMK Negeri 9 Sukamaju/);
});

test("data awal: 5 template, slug cocok dengan demo, harga sesuai brief", () => {
  assert.deepEqual(starterSchoolTemplates.map((t) => t.slug), [...SCHOOL_DEMO_SLUGS]);
  assert.deepEqual(
    starterSchoolTemplates.map((t) => [t.oneTimePrice, t.annualPrice, t.badge]),
    [[1_500_000, 650_000, null], [2_800_000, 1_100_000, "Paling Diminati"], [4_500_000, 1_750_000, "Paket Lengkap Yayasan"], [7_500_000, 2_900_000, "Prestise"], [6_500_000, 2_500_000, null]],
  );
  assert.ok(isSchoolDemoSlug("al-mizan-terpadu"));
  assert.ok(!isSchoolDemoSlug("tidak-ada"));
});

const base = {
  name: "Nusantara Akademika",
  tagline: "Website profil resmi yang rapi dan formal.",
  targetAudience: "SD / SMP",
  oneTimePrice: "1500000",
  annualPrice: "650000",
  badge: "",
  features: "Fitur satu\n\n  Fitur dua  \r\nFitur tiga",
  highlights: "",
  isActive: "on",
  sortOrder: "0",
};

test("schoolTemplateSchema: baris fitur → JSON, badge kosong → null, checkbox", () => {
  const r = schoolTemplateSchema.parse(base);
  assert.equal(r.features, JSON.stringify(["Fitur satu", "Fitur dua", "Fitur tiga"]));
  assert.equal(r.highlights, "[]");
  assert.equal(r.badge, null);
  assert.equal(r.isActive, true);
  assert.equal(r.oneTimePrice, 1_500_000);
  assert.equal(schoolTemplateSchema.parse({ ...base, isActive: undefined }).isActive, false);
});

test("schoolTemplateSchema: tolak harga terlalu kecil & fitur kosong", () => {
  const r = schoolTemplateSchema.safeParse({ ...base, oneTimePrice: "100", features: " \n " });
  assert.equal(r.success, false);
  const paths = r.success ? [] : r.error.issues.map((i) => i.path[0]);
  assert.ok(paths.includes("oneTimePrice"));
  assert.ok(paths.includes("features"));
});
