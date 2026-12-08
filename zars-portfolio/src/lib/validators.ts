import { z } from "zod";
import { EXPERIENCE_TYPES, PRODUCT_CATEGORIES, SKILL_LEVELS } from "./constants";
import { isTemplateKey } from "@/invitations/template-keys";
import { slugify } from "./utils";
import { youtubeId } from "./video";

const isHttpUrl = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

/** URL http(s) opsional: string kosong → null. */
export const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || isHttpUrl(v), "URL harus diawali http:// atau https://")
  .transform((v) => (v === "" ? null : v));

/** Gambar: path hasil upload lokal atau URL https. */
export const optionalImage = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/uploads/") || isHttpUrl(v), "Path gambar tidak valid")
  .transform((v) => (v === "" ? null : v));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

/** Field terjemahan EN opsional (kosong → null). */
const en = (max: number) => optionalText(max).optional().transform((v) => v ?? null);

/** URL video YouTube opsional. */
const optionalVideo = optionalUrl.refine((v) => v === null || youtubeId(v) !== null, "Hanya link YouTube yang didukung");

/** Galeri: JSON array path gambar (maks 12) → disimpan kembali sebagai JSON string. */
export const galleryField = z
  .string()
  .optional()
  .transform((v, ctx) => {
    let arr: unknown;
    try {
      arr = JSON.parse(v?.trim() || "[]");
    } catch {
      arr = null;
    }
    const ok = Array.isArray(arr) && arr.length <= 12 && arr.every((x) => typeof x === "string" && (x.startsWith("/uploads/") || isHttpUrl(x)));
    if (!ok) {
      ctx.addIssue({ code: "custom", message: "Galeri tidak valid (maks 12 gambar)" });
      return z.NEVER;
    }
    return JSON.stringify(arr);
  });

const slugField = z
  .string()
  .trim()
  .min(2, "Slug minimal 2 karakter")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung");

const categoryIdField = z.string().trim().min(1, "Pilih kategori").max(40);

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Gunakan format hex, mis. #E62129");
const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());
const intField = (min = 0, max = 9999) => z.coerce.number().int().min(min).max(max);
const keys = <T extends Record<string, string>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

export const projectSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(120),
  slug: z
    .string()
    .trim()
    .min(3, "Slug minimal 3 karakter")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
  titleEn: en(120),
  categoryId: categoryIdField,
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(280),
  summaryEn: en(280),
  description: z.string().trim().min(20, "Deskripsi minimal 20 karakter").max(10000),
  descriptionEn: en(10000),
  thumbnail: optionalImage,
  gallery: galleryField,
  videoUrl: optionalVideo.optional().transform((v) => v ?? null),
  techStack: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v.split(",").some((t) => t.trim()), "Tambahkan minimal 1 alat/teknologi"),
  demoUrl: optionalUrl,
  repoUrl: optionalUrl,
  featured: checkbox,
  sortOrder: intField(),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Nama skill wajib diisi").max(60),
  categoryId: categoryIdField,
  level: z.enum(SKILL_LEVELS, { error: "Pilih tingkat" }),
  icon: z.string().trim().max(40).default("code"),
  sortOrder: intField(),
});

const monthInput = z
  .string()
  .regex(/^\d{4}-\d{2}$/, "Format bulan tidak valid")
  .transform((v) => new Date(`${v}-01T00:00:00.000Z`));

export const experienceSchema = z
  .object({
    type: z.enum(keys(EXPERIENCE_TYPES), { error: "Pilih jenis" }),
    role: z.string().trim().min(2, "Peran/posisi wajib diisi").max(140),
    roleEn: en(140),
    organization: z.string().trim().min(2, "Instansi wajib diisi").max(140),
    location: optionalText(100),
    startDate: monthInput,
    endDate: z.union([z.literal("").transform(() => null), monthInput]),
    description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(2000),
    descriptionEn: en(2000),
    sortOrder: intField(),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, {
    message: "Tanggal selesai tidak boleh sebelum tanggal mulai",
    path: ["endDate"],
  });

export const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  role: z.string().trim().min(2).max(120),
  roleEn: en(120),
  roles: z.string().trim().max(300).default(""),
  rolesEn: z.string().trim().max(300).default(""),
  headline: z.string().trim().min(5).max(160),
  headlineEn: en(160),
  tagline: z.string().trim().min(10).max(320),
  taglineEn: en(320),
  bio: z.string().trim().min(20).max(2000),
  bioEn: en(2000),
  avatarUrl: optionalImage,
  location: optionalText(100),
  address: optionalText(300),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Email tidak valid")
    .transform((v) => (v === "" ? null : v)),
  isAvailable: checkbox,
  statusText: z.string().trim().min(2).max(60),
  statusTextEn: en(60),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || /^\+?[0-9][0-9\s-]{7,18}$/.test(v), "Nomor WhatsApp tidak valid")
    .transform((v) => (v === "" ? null : v)),
  youtubeUrl: optionalUrl,
  behanceUrl: optionalUrl,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  instagramUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  accentPrimary: hexColor,
  accentSecondary: hexColor,
  yearsExperience: intField(0, 80),
  projectsCompleted: intField(0, 100000),
  paymentInfo: en(1000),
  paymentInfoEn: en(1000),
});

export const messageSchema = z.object({
  name: z.string().trim().min(2, "nameMin").max(80),
  email: z.email("emailInvalid").max(120),
  subject: optionalText(120),
  body: z.string().trim().min(10, "bodyMin").max(3000),
});

export const categorySchema = z
  .object({
    kind: z.enum(["PROJECT", "SKILL"], { error: "Jenis kategori tidak valid" }),
    name: z.string().trim().min(2, "Nama minimal 2 karakter").max(60),
    nameEn: en(60),
    slug: z.string().trim().max(80).optional(),
    sortOrder: intField(),
  })
  .transform((v, ctx) => {
    const slug = v.slug || slugify(v.name);
    const r = slugField.safeParse(slug);
    if (!r.success) {
      ctx.addIssue({ code: "custom", path: ["slug"], message: r.error.issues[0]!.message });
      return z.NEVER;
    }
    return { ...v, slug: r.data };
  });

/** Layanan tambahan undangan. */
export const addonSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(80),
  nameEn: en(80),
  price: z.coerce.number({ error: "Harga harus angka" }).int("Harga tanpa desimal").min(1000, "Harga minimal Rp1.000").max(100_000_000),
  forever: checkbox,
  isActive: checkbox,
  sortOrder: intField(),
});

export const productSchema = z
  .object({
    type: z.enum(["DIGITAL", "SERVICE", "INVITATION"], { error: "Pilih jenis produk" }),
    templateKey: z.string().trim().max(40).optional().transform((v) => v || null),
    slug: slugField.refine((v) => v !== "custom", "Slug \"custom\" dipakai halaman Pesan Custom"),
    title: z.string().trim().min(3, "Judul minimal 3 karakter").max(120),
    titleEn: en(120),
    summary: z.string().trim().min(5, "Ringkasan minimal 5 karakter").max(200),
    summaryEn: en(200),
    description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(10000),
    descriptionEn: en(10000),
    price: z.coerce.number({ error: "Harga harus angka" }).int("Harga tanpa desimal").min(1000, "Harga minimal Rp1.000").max(100_000_000),
    thumbnail: optionalImage,
    gallery: galleryField,
    deliveryDays: z
      .string()
      .optional()
      .transform((v) => (v?.trim() ? Number(v) : null))
      .pipe(z.number().int().min(1, "Minimal 1 hari").max(365).nullable()),
    briefHint: en(500),
    briefHintEn: en(500),
    category: z.enum(PRODUCT_CATEGORIES, { error: "Pilih kategori" }).default("lainnya"),
    demoUrl: optionalUrl.optional().transform((v) => v ?? null),
    customPrice: z
      .string()
      .optional()
      .transform((v) => (v?.trim() ? Number(v) : null))
      .pipe(z.number({ error: "Harga harus angka" }).int("Harga tanpa desimal").min(1000, "Harga minimal Rp1.000").max(100_000_000).nullable()),
    priceHemat: z
      .string()
      .optional()
      .transform((v) => (v?.trim() ? Number(v) : null))
      .pipe(z.number({ error: "Harga harus angka" }).int("Harga tanpa desimal").min(1000, "Harga minimal Rp1.000").max(100_000_000).nullable()),
    isActive: checkbox,
    sortOrder: intField(),
  })
  .refine((v) => v.type !== "SERVICE" || v.deliveryDays !== null, { message: "Isi estimasi pengerjaan (hari)", path: ["deliveryDays"] })
  .refine((v) => v.customPrice === null || v.type !== "DIGITAL", { message: "Versi custom hanya untuk jasa & undangan", path: ["customPrice"] })
  .refine((v) => v.type !== "INVITATION" || isTemplateKey(v.templateKey), { message: "Pilih template undangan", path: ["templateKey"] })
  .refine((v) => v.customPrice === null || v.customPrice > v.price, { message: "Harga custom harus lebih mahal dari harga template", path: ["customPrice"] })
  .refine((v) => v.type !== "INVITATION" || v.priceHemat === null || v.priceHemat < v.price, { message: "Paket Hemat harus lebih murah dari Paket Terima Beres", path: ["priceHemat"] })
  // Undangan: kategori & demo mengikuti template; produk lain tak punya templateKey.
  .transform((v) =>
    v.type === "INVITATION"
      ? { ...v, category: "undangan" as const, demoUrl: v.demoUrl ?? `/u/demo-${v.templateKey}`, deliveryDays: null }
      : { ...v, templateKey: null, priceHemat: null },
  );

/** Textarea satu butir per baris → JSON array string. */
const lineList = (label: string, min: number, maxItems: number, maxLen = 120) =>
  z
    .string()
    .max(5000)
    .transform((v) => v.split(/\r?\n/).map((s) => s.trim()).filter(Boolean))
    .pipe(
      z
        .array(z.string().max(maxLen, `Tiap ${label} maks ${maxLen} karakter`))
        .min(min, `Isi minimal ${min} ${label}`)
        .max(maxItems, `Maksimal ${maxItems} ${label}`),
    )
    .transform((a) => JSON.stringify(a));

const priceField = z.coerce
  .number({ error: "Harga harus angka" })
  .int("Harga tanpa desimal")
  .min(50_000, "Harga minimal Rp50.000")
  .max(1_000_000_000);

export const schoolTemplateSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(60),
  tagline: z.string().trim().min(10, "Tagline minimal 10 karakter").max(200),
  targetAudience: z.string().trim().min(3, "Target minimal 3 karakter").max(120),
  oneTimePrice: priceField,
  annualPrice: priceField,
  badge: optionalText(40),
  features: lineList("fitur", 1, 12),
  highlights: lineList("keunggulan", 0, 6),
  isActive: checkbox,
  sortOrder: intField(),
});

export type FieldErrors = Record<string, string[] | undefined>;
export type ActionState = { ok: boolean; message?: string; errors?: FieldErrors; ts?: number };
export const initialActionState: ActionState = { ok: false };

export function formToObject(formData: FormData) {
  const obj: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string") obj[k] = v;
  return obj;
}
