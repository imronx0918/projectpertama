import { z } from "zod";
import { GALLERY_EXTRA, type Perks } from "./pricing";

const t = (max: number) => z.string().trim().max(max);
const date = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Tanggal tidak valid");
const time = z.string().regex(/^(\d{2}:\d{2})?$/, "Jam tidak valid");
const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Warna tidak valid").transform((v) => v.toLowerCase());
const url = z.string().trim().max(500).regex(/^(https:\/\/\S+)?$/, "Tautan harus diawali https://");
/** Hanya berkas milik undangan sendiri di /uploads/inv/<id>/ (bukan URL luar, tanpa traversal). */
const media = (ext: string) => z.string().regex(new RegExp(`^(/uploads/inv/[a-z0-9]{8,32}/[a-z0-9-]{4,40}\\.(${ext}))?$`), "Berkas tidak valid");
const photo = media("jpg|png|webp");
/** Video hanya dari YouTube (disematkan lewat youtube-nocookie). */
const youtube = z.string().trim().max(300).regex(/^(https:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|live\/|embed\/)|youtu\.be\/)[\w-]{11}\S*)?$/, "Tautan harus video YouTube");

const person = z.object({ panggilan: t(30), lengkap: t(80), keterangan: t(60), ayah: t(80), ibu: t(80) });
const event = z.object({ nama: t(40), tanggal: date, mulai: time, selesai: time, zona: z.enum(["WIB", "WITA", "WIT"]), tempat: t(100), alamat: t(300), maps: url });

export const invitationContentSchema = z.object({
  pria: person,
  wanita: person,
  acara: z.array(event).min(1).max(4),
  kisah: z.object({ aktif: z.boolean(), judul: t(40), bab: z.array(z.object({ tahun: t(20), judul: t(80), isi: t(1200) })).max(8) }),
  ayat: z.object({ aktif: z.boolean(), teks: t(800), sumber: t(80) }),
  teks: z.object({ salam: t(120), pembuka: t(500), penutup: t(500), salamPenutup: t(120), keluarga: t(300) }),
  hadiah: z.object({
    aktif: z.boolean(),
    teks: t(300),
    rekening: z.array(z.object({ bank: t(30), nomor: t(30), nama: t(60) })).max(4),
    kado: z.object({ penerima: t(60), telepon: t(20), alamat: t(300) }),
  }),
  musik: z.object({ file: media("mp3"), judul: t(80), artis: t(80) }),
  foto: z.object({ sampul: photo, pria: photo, wanita: photo, galeri: z.array(photo.refine((v) => v !== "")).max(GALLERY_EXTRA) }),
  tema: z.object({ utama: color, latar: color, tinta: color }),
  // Ditambahkan belakangan: bawaan agar konten lama tetap terbaca.
  video: z.object({ url: youtube }).default({ url: "" }),
  live: z.object({ aktif: z.boolean(), url, teks: t(200) }).default({ aktif: false, url: "", teks: "" }),
});
export type InvitationContent = z.infer<typeof invitationContentSchema>;

const emptyPerson = (keterangan: string) => ({ panggilan: "", lengkap: "", keterangan, ayah: "", ibu: "" });

export function defaultContent(): InvitationContent {
  return {
    pria: emptyPerson("Putra dari"),
    wanita: emptyPerson("Putri dari"),
    acara: [
      { nama: "Akad Nikah", tanggal: "", mulai: "08:00", selesai: "", zona: "WIB", tempat: "", alamat: "", maps: "" },
      { nama: "Resepsi", tanggal: "", mulai: "10:00", selesai: "", zona: "WIB", tempat: "", alamat: "", maps: "" },
    ],
    kisah: { aktif: false, judul: "Love Story", bab: [] },
    ayat: {
      aktif: true,
      teks: "Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar kamu merasa tenteram kepadanya. Dia menjadikan di antaramu rasa cinta dan kasih sayang.",
      sumber: "QS. Ar-Rum: 21",
    },
    teks: {
      salam: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
      pembuka: "Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami.",
      penutup: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
      salamPenutup: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
      keluarga: "",
    },
    hadiah: { aktif: false, teks: "Doa restu Anda adalah karunia terindah bagi kami. Bagi yang ingin memberikan tanda kasih, dapat melalui:", rekening: [], kado: { penerima: "", telepon: "", alamat: "" } },
    musik: { file: "", judul: "", artis: "" },
    foto: { sampul: "", pria: "", wanita: "", galeri: [] },
    tema: { utama: "#a8131c", latar: "#f7f4f0", tinta: "#2d2424" },
    video: { url: "" },
    live: { aktif: false, url: "", teks: "" },
  };
}

/** Isian yang terbuka saat draf (belum bayar); selebihnya selalu diambil dari `prev`. */
export function mergeDraft(prev: InvitationContent, input: InvitationContent): InvitationContent {
  const pick = (p: InvitationContent["pria"], i: InvitationContent["pria"]) => ({ ...p, panggilan: i.panggilan, lengkap: i.lengkap });
  return {
    ...prev,
    pria: pick(prev.pria, input.pria),
    wanita: pick(prev.wanita, input.wanita),
    acara: prev.acara.map((a, n) => (n === 0 ? { ...a, tanggal: input.acara[0]?.tanggal ?? a.tanggal } : a)),
    foto: { ...prev.foto, sampul: input.foto.sampul },
    tema: input.tema,
  };
}

/** Kosongkan bagian yang tidak termasuk paket (dipakai saat simpan & tampil, jadi tak bisa diakali dari klien). */
export function applyPerks(c: InvitationContent, p: Perks): InvitationContent {
  return {
    ...c,
    kisah: p.story ? c.kisah : { ...c.kisah, aktif: false, bab: [] },
    foto: { ...c.foto, galeri: c.foto.galeri.slice(0, p.gallery) },
    video: p.video ? c.video : { url: "" },
    live: p.live ? c.live : { aktif: false, url: "", teks: "" },
    hadiah: p.gift ? c.hadiah : { ...c.hadiah, kado: { penerima: "", telepon: "", alamat: "" } },
  };
}

/** Baca konten dari DB; konten rusak/lama jatuh ke bawaan agar halaman tak pernah error. */
export function parseContent(json: string): InvitationContent {
  try {
    const r = invitationContentSchema.safeParse(JSON.parse(json));
    if (r.success) return r.data;
  } catch {}
  return defaultContent();
}
