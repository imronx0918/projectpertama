import { z } from "zod";
import { THEME_KEYS } from "@/config/themes";

const text = (max: number, label = "Kolom ini") =>
  z.string().trim().min(1, `${label} wajib diisi`).max(max, `${label} maksimal ${max} karakter`);
const optionalText = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter`);

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Path lokal (/uploads/...) atau URL http(s). Kosong diperbolehkan. */
const mediaUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v), "Harus path /uploads/... atau URL http(s)");

const linkUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Link harus diawali http:// atau https://");

const date = z.string().regex(DATE, "Format tanggal YYYY-MM-DD");
const time = z.string().regex(TIME, "Format jam HH:mm");
const optionalTime = z.string().refine((v) => v === "" || TIME.test(v), "Format jam HH:mm atau kosong");

export const settingSchema = z
  .object({
    theme: z.enum(THEME_KEYS),

    groomNickname: text(40, "Nama panggilan"),
    groomFullName: text(120, "Nama lengkap"),
    groomChildOrder: text(30, "Anak ke-"),
    groomFather: text(120, "Nama ayah"),
    groomMother: text(120, "Nama ibu"),
    groomPhoto: mediaUrl,
    groomInstagram: optionalText(60),

    brideNickname: text(40, "Nama panggilan"),
    brideFullName: text(120, "Nama lengkap"),
    brideChildOrder: text(30, "Anak ke-"),
    brideFather: text(120, "Nama ayah"),
    brideMother: text(120, "Nama ibu"),
    bridePhoto: mediaUrl,
    brideInstagram: optionalText(60),

    openingGreeting: text(160, "Salam pembuka"),
    openingText: text(1000, "Kalimat pembuka"),
    quoteText: text(1000, "Kutipan"),
    quoteSource: optionalText(120),
    closingText: text(1000, "Kalimat penutup"),
    hashtag: optionalText(60),

    timezone: z.enum(["WIB", "WITA", "WIT"]),
    akadDate: date,
    akadStart: time,
    akadEnd: optionalTime,
    akadVenue: text(160, "Nama tempat akad"),
    akadAddress: text(400, "Alamat akad"),
    akadMapsUrl: linkUrl,
    resepsiDate: date,
    resepsiStart: time,
    resepsiEnd: optionalTime,
    resepsiVenue: text(160, "Nama tempat resepsi"),
    resepsiAddress: text(400, "Alamat resepsi"),
    resepsiMapsUrl: linkUrl,

    musicUrl: mediaUrl,
    musicTitle: optionalText(120),
    musicArtist: optionalText(120),
    musicAutoplay: z.boolean(),
    lyrics: z.string().max(20000, "Lirik terlalu panjang"),
  })
  .partial();

export type SettingInput = z.infer<typeof settingSchema>;

export const pinChangeSchema = z
  .object({
    currentPin: z.string().regex(/^\d{4,8}$/, "PIN lama tidak valid"),
    newPin: z.string().regex(/^\d{4,8}$/, "PIN baru harus 4–8 digit angka"),
  })
  .refine((v) => v.currentPin !== v.newPin, { message: "PIN baru harus berbeda", path: ["newPin"] });

export const storySchema = z.object({
  title: text(120, "Judul"),
  dateLabel: text(60, "Waktu"),
  description: text(1200, "Cerita"),
});

export const giftSchema = z.object({
  type: z.enum(["bank", "ewallet"]),
  provider: text(40, "Bank / e-wallet"),
  accountNumber: text(40, "Nomor rekening"),
  accountName: text(120, "Atas nama"),
});

export const photoSchema = z.object({
  url: mediaUrl.refine((v) => v !== "", "URL foto wajib diisi"),
  caption: optionalText(200),
});

export const guestSchema = z.object({
  name: text(120, "Nama tamu"),
  category: z.enum(["REGULER", "VIP", "KELUARGA"]),
  whatsapp: z
    .string()
    .trim()
    .max(25)
    .refine((v) => v === "" || /^[+\d][\d\s-]{6,}$/.test(v), "Nomor WhatsApp tidak valid"),
  quota: z.coerce.number().int().min(1, "Kuota minimal 1").max(50, "Kuota maksimal 50"),
});

export const wishModerationSchema = z.object({ hidden: z.boolean() });

export const rsvpSchema = z
  .object({
    name: text(80, "Nama"),
    attendance: z.enum(["HADIR", "TIDAK_HADIR"]),
    guestCount: z.coerce.number().int().min(0).max(20),
    message: text(600, "Ucapan"),
    /** Jebakan bot: harus kosong. */
    website: z.string().max(0).optional(),
  })
  .transform((v) => ({ ...v, guestCount: v.attendance === "HADIR" ? Math.max(1, v.guestCount) : 0 }));

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Data tidak valid";
}
