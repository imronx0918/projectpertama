/**
 * Kelola produk toko dari terminal. Jalankan dari folder situs (produksi: ~/apps/zars.my.id):
 *   npx tsx scripts/produk.ts draf <folder>          produk.json + gambar + berkas → produk DRAF
 *   npx tsx scripts/produk.ts template-web <slug>    template website lembaga dari kode → DRAF
 *   npx tsx scripts/produk.ts terbitkan <slug>       tampilkan produk/template ke pembeli
 */
import { randomBytes } from "node:crypto";
import { existsSync, realpathSync } from "node:fs";
import { copyFile, mkdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { z } from "zod";
import { prisma } from "../src/lib/prisma";
import { starterSchoolTemplates } from "../src/lib/school-templates";
import { STORAGE_ROOT } from "../src/lib/storage";
import { productSchema } from "../src/lib/validators";

const nama = z.string().refine((v) => v !== "" && v !== "." && v !== ".." && path.basename(v) === v, "Harus nama berkas di dalam folder produk");
const angka = z.number().int().optional();
/** strictObject: salah ketik nama kolom langsung ditolak, bukan diam-diam hilang. */
const manifestSchema = z.strictObject({
  type: z.string(), slug: z.string(), title: z.string(), titleEn: z.string().optional(),
  summary: z.string(), summaryEn: z.string().optional(), description: z.string(), descriptionEn: z.string().optional(),
  price: z.number(), category: z.string(), sortOrder: angka, deliveryDays: angka, customPrice: angka, priceHemat: angka,
  briefHint: z.string().optional(), briefHintEn: z.string().optional(), demoUrl: z.string().default(""), templateKey: z.string().optional(),
  sampul: nama, galeri: z.array(nama).max(12).default([]), berkas: nama.optional(),
});

/** Periksa produk.json memakai aturan yang sama dengan form admin; hasilnya selalu draf. */
export function siapkan(json: unknown) {
  const { sampul, galeri, berkas, ...isi } = manifestSchema.parse(json);
  const teks = Object.fromEntries(Object.entries(isi).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]));
  const data = productSchema.parse({ ...teks, sortOrder: teks.sortOrder ?? "0", thumbnail: "", gallery: "[]", isActive: "false" });
  if (data.type === "DIGITAL" && !berkas) throw new Error('Produk DIGITAL wajib punya "berkas".');
  if (data.type !== "DIGITAL" && berkas) throw new Error('"berkas" hanya untuk produk DIGITAL.');
  return { data, sampul, galeri, berkas };
}

async function draf(folder: string) {
  const { data, sampul, galeri, berkas } = siapkan(JSON.parse(await readFile(path.join(folder, "produk.json"), "utf8")));
  if (await prisma.product.findUnique({ where: { slug: data.slug } })) throw new Error(`Slug "${data.slug}" sudah ada. Ubah produknya lewat admin.`);

  // Olah semua gambar dulu: berkas rusak menggagalkan proses sebelum ada yang ditulis.
  const gambar = await Promise.all([sampul, ...galeri].map((n) => sharp(path.join(folder, n)).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer()));
  if (berkas) {
    const s = await stat(path.join(folder, berkas));
    if (!s.isFile() || s.size === 0) throw new Error(`Berkas "${berkas}" kosong atau bukan berkas.`);
  }

  const dibuat: string[] = [];
  try {
    const dirGambar = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(dirGambar, { recursive: true });
    const urls: string[] = [];
    for (const buf of gambar) {
      const n = `${data.slug}-${randomBytes(6).toString("hex")}.jpg`;
      dibuat.push(path.join(dirGambar, n));
      await writeFile(path.join(dirGambar, n), buf);
      urls.push(`/uploads/products/${n}`);
    }
    let filePath: string | null = null;
    if (berkas) {
      const dir = path.join(STORAGE_ROOT, "products");
      await mkdir(dir, { recursive: true });
      filePath = `${randomBytes(12).toString("hex")}.${path.extname(berkas).slice(1).toLowerCase().match(/^[a-z0-9]{1,8}$/)?.[0] ?? "bin"}`;
      dibuat.push(path.join(dir, filePath));
      await copyFile(path.join(folder, berkas), path.join(dir, filePath));
    }
    const p = await prisma.product.create({ data: { ...data, thumbnail: urls[0]!, gallery: JSON.stringify(urls.slice(1)), filePath, fileName: berkas ?? null } });
    console.log(`Draf tersimpan: ${p.title} (${p.slug}) → /admin/products/${p.id}/edit`);
  } catch (error) {
    await Promise.all(dibuat.map((f) => unlink(f).catch(() => undefined)));
    throw error;
  }
}

async function templateWeb(slug: string) {
  const t = starterSchoolTemplates.find((x) => x.slug === slug);
  if (!t) throw new Error(`Template "${slug}" tidak ada di src/lib/school-templates.ts.`);
  await prisma.schoolTemplate.create({ data: { ...t, features: JSON.stringify(t.features), highlights: JSON.stringify(t.highlights), isActive: false } });
  console.log(`Draf tersimpan: ${t.name} → /demo/sekolah/${slug} (masuk admin untuk melihat)`);
}

async function terbitkan(slug: string) {
  const p = await prisma.product.findUnique({ where: { slug } });
  if (p?.type === "DIGITAL" && !(p.filePath && existsSync(path.join(STORAGE_ROOT, "products", p.filePath)))) throw new Error("Berkas unduhan tidak ditemukan.");
  if (p) await prisma.product.update({ where: { slug }, data: { isActive: true } });
  else await prisma.schoolTemplate.update({ where: { slug }, data: { isActive: true } });
  console.log(`Terbit: ${slug}`);
}

const PERINTAH: Record<string, (arg: string) => Promise<void>> = { draf, "template-web": templateWeb, terbitkan };

async function main() {
  const [cmd = "", arg] = process.argv.slice(2);
  const jalankan = PERINTAH[cmd];
  if (!jalankan || !arg) throw new Error("Pakai: npx tsx scripts/produk.ts draf <folder> | template-web <slug> | terbitkan <slug>");
  if (!existsSync("prisma/schema.prisma")) throw new Error("Jalankan dari folder situs, mis. ~/apps/zars.my.id");
  console.log(`Situs: ${process.cwd()}`);
  await jalankan(arg);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main()
    .catch((e) => {
      console.error("GAGAL:", e instanceof z.ZodError ? z.prettifyError(e) : (e as Error).message);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
