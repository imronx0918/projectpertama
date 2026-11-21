import { z } from "zod";
import { EXPERIENCE_TYPES, PROJECT_CATEGORIES, SKILL_CATEGORIES, SKILL_LEVELS } from "./constants";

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

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Gunakan format hex, mis. #38BDF8");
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
  category: z.enum(keys(PROJECT_CATEGORIES), { error: "Pilih kategori" }),
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(280),
  description: z.string().trim().min(20, "Deskripsi minimal 20 karakter").max(10000),
  thumbnail: optionalImage,
  techStack: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v.split(",").some((t) => t.trim()), "Tambahkan minimal 1 teknologi"),
  demoUrl: optionalUrl,
  repoUrl: optionalUrl,
  featured: checkbox,
  sortOrder: intField(),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Nama skill wajib diisi").max(60),
  category: z.enum(keys(SKILL_CATEGORIES), { error: "Pilih kategori" }),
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
    organization: z.string().trim().min(2, "Instansi wajib diisi").max(140),
    location: optionalText(100),
    startDate: monthInput,
    endDate: z.union([z.literal("").transform(() => null), monthInput]),
    description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(2000),
    sortOrder: intField(),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, {
    message: "Tanggal selesai tidak boleh sebelum tanggal mulai",
    path: ["endDate"],
  });

export const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  role: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(5).max(160),
  tagline: z.string().trim().min(10).max(320),
  bio: z.string().trim().min(20).max(2000),
  avatarUrl: optionalImage,
  location: optionalText(100),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Email tidak valid")
    .transform((v) => (v === "" ? null : v)),
  isAvailable: checkbox,
  statusText: z.string().trim().min(2).max(60),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  instagramUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  accentPrimary: hexColor,
  accentSecondary: hexColor,
  yearsExperience: intField(0, 80),
  projectsCompleted: intField(0, 100000),
});

export const messageSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("Please enter a valid email").max(120),
  subject: optionalText(120),
  body: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
});

export type FieldErrors = Record<string, string[] | undefined>;
export type ActionState = { ok: boolean; message?: string; errors?: FieldErrors; ts?: number };
export const initialActionState: ActionState = { ok: false };

export function formToObject(formData: FormData) {
  const obj: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string") obj[k] = v;
  return obj;
}
