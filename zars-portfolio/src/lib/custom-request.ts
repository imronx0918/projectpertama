// Permintaan pesanan custom (tanpa harga tetap): validasi + teks pesan untuk admin & WhatsApp. Aman dipakai di klien.
import { z } from "zod";
import { PRODUCT_CATEGORIES } from "./constants";

export const customRequestSchema = z.object({
  kind: z.enum(PRODUCT_CATEGORIES),
  name: z.string().trim().min(2, "nameMin").max(80),
  email: z.email("emailInvalid").max(120),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || /^\+?\d{9,15}$/.test(v.replace(/[\s-]/g, "")), "waInvalid")
    .default(""),
  budget: z.string().trim().max(40).default(""),
  deadline: z.string().trim().max(60).default(""),
  detail: z.string().trim().min(10, "bodyMin").max(3000),
});
export type CustomRequest = z.infer<typeof customRequestSchema>;

/** Teks permintaan; dipakai sebagai isi Pesan di admin dan pesan WhatsApp. kindLabel = label kategori bahasa aktif. */
export function customRequestText(r: CustomRequest, kindLabel: string) {
  const info = [
    `Nama: ${r.name}`,
    `Email: ${r.email}`,
    r.whatsapp && `WhatsApp: ${r.whatsapp}`,
    r.budget && `Anggaran: ${r.budget}`,
    r.deadline && `Tenggat: ${r.deadline}`,
  ].filter(Boolean);
  return [`Halo, saya ingin pesan custom: *${kindLabel}*`, info.join("\n"), r.detail].join("\n\n");
}
