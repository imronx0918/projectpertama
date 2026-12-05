import { formatRupiah } from "@/lib/i18n";

/** Paket undangan. Harga per produk: HEMAT = priceHemat, STANDAR = price, CUSTOM = customPrice. */
export const TIERS = ["HEMAT", "STANDAR", "CUSTOM"] as const;
export type Tier = (typeof TIERS)[number];
export const isTier = (v: unknown): v is Tier => TIERS.includes(v as Tier);

export const FOREVER_DAYS = 36500;

type Text = { id: string; en: string };
export type TierInfo = { service: "self_service" | "full_service" | "custom_exclusive"; popular: boolean; days: number; name: Text; tagline: Text; features: Text[] };

const f = (id: string, en: string): Text => ({ id, en });

export const TIER_INFO: Record<Tier, TierInfo> = {
  HEMAT: {
    service: "self_service",
    popular: false,
    days: 183,
    name: f("Paket Hemat", "Saver Package"),
    tagline: f("Cocok untuk yang ingin praktis & hemat", "Practical and budget-friendly"),
    features: [
      f("Alamat zars.my.id/u/nama-pasangan", "Address zars.my.id/u/couple-name"),
      f("Masa aktif 6 bulan", "Active for 6 months"),
      f("Pilihan template standar", "Choice of standard templates"),
      f("Isi & edit data sendiri lewat editor", "Fill in & edit it yourself in the editor"),
      f("Unlimited nama tamu (Kepada Yth.)", "Unlimited guest names (personal links)"),
      f("RSVP & kolom ucapan", "RSVP & guest wishes"),
      f("Navigasi Google Maps & hitung mundur", "Google Maps directions & countdown"),
      f("Amplop digital (transfer bank / e-wallet)", "Digital envelope (bank transfer / e-wallet)"),
      f("Musik latar", "Background music"),
    ],
  },
  STANDAR: {
    service: "full_service",
    popular: true,
    days: 365,
    name: f("Paket Terima Beres", "Done-For-You Package"),
    tagline: f("Semua data diinputkan oleh admin, siap sebar", "We enter everything for you, ready to share"),
    features: [
      f("Semua fitur Paket Hemat", "Everything in Saver"),
      f("Terima beres: data, foto & teks diinput admin", "Done for you: data, photos & text entered by us"),
      f("Masa aktif 1 tahun penuh", "Active for a full year"),
      f("Bebas request musik latar (MP3 / YouTube)", "Request any background music (MP3 / YouTube)"),
      f("Galeri hingga 15 foto + 1 video", "Gallery up to 15 photos + 1 video"),
      f("Timeline Love Story", "Love Story timeline"),
      f("Live streaming & kirim kado fisik", "Live streaming & physical gift address"),
      f("Gratis revisi minor hingga 3 kali", "Up to 3 free minor revisions"),
    ],
  },
  CUSTOM: {
    service: "custom_exclusive",
    popular: false,
    days: 365,
    name: f("Paket Eksklusif", "Exclusive Package"),
    tagline: f("Desain eksklusif, prioritas pengerjaan & fitur maksimal", "Exclusive design, priority work & every feature"),
    features: [
      f("Semua fitur Paket Terima Beres", "Everything in Done-For-You"),
      f("Kustom desain, palet warna & tata letak (termasuk Bento Grid / transisi 3D)", "Custom design, colours & layout (incl. Bento Grid / 3D transitions)"),
      f("Prioritas pengerjaan kilat (maks. 24 jam)", "Priority turnaround (max. 24 hours)"),
      f("Unlimited galeri foto & video pre-wedding", "Unlimited photo gallery & pre-wedding video"),
      f("Gratis custom domain .my.id (1 tahun) ATAU masa aktif selamanya", "Free .my.id domain (1 year) OR lifetime active period"),
      f("Revisi minor sepuasnya hingga hari H", "Unlimited minor revisions until the big day"),
    ],
  },
};

/** Bagian undangan yang hanya ada di paket tertentu (lihat daftar fitur di TIER_INFO). gallery = maks. foto galeri (0 = tidak ada). */
export type Perks = { story: boolean; gallery: number; video: boolean; live: boolean; gift: boolean };
export const GALLERY_BASE = 15;
export const GALLERY_EXTRA = 30;
/** Undangan aktif tanpa pembayaran (diaktifkan admin): semua fitur, galeri penuh. */
export const ALL_PERKS: Perks = { story: true, gallery: GALLERY_EXTRA, video: true, live: true, gift: true };

/**
 * Hemat: tanpa Love Story, galeri, video, live streaming & alamat kado fisik.
 * Add-on galeri: galeri jadi 30 foto (semua paket) dan, untuk Hemat, membuka video.
 */
export function perksFor(tier: string | null, addonNames: string[] = []): Perks {
  // shortcut: add-on dikenali dari namanya ("Galeri"); ganti ke kolom fitur di Addon bila add-on makin banyak.
  const extra = addonNames.some((n) => /galeri/i.test(n));
  if (tier === null) return ALL_PERKS;
  if (tier !== "HEMAT") return { ...ALL_PERKS, gallery: extra ? GALLERY_EXTRA : GALLERY_BASE };
  return { story: false, gallery: extra ? GALLERY_EXTRA : 0, video: extra, live: false, gift: false };
}

type PricedProduct = { price: number; priceHemat: number | null; customPrice: number | null };
export type AddonDTO = { id: string; name: string; price: number; forever: boolean };

export function tierPrice(p: PricedProduct, tier: Tier): number | null {
  return tier === "HEMAT" ? p.priceHemat : tier === "CUSTOM" ? p.customPrice : p.price;
}

/** Rincian harga dari data DB (bukan dari klien). null = paket tidak tersedia untuk produk ini. */
export function quote(p: PricedProduct, tier: Tier, addons: AddonDTO[], picked: string[]) {
  const base = tierPrice(p, tier);
  if (base == null) return null;
  const chosen = addons.filter((a) => picked.includes(a.id));
  return {
    base,
    addons: chosen,
    price: base + chosen.reduce((n, a) => n + a.price, 0),
    days: chosen.some((a) => a.forever) ? FOREVER_DAYS : TIER_INFO[tier].days,
  };
}

/** Pesan WhatsApp ke admin berisi rincian pesanan. */
export function orderWaText(o: { code: string; product: string; tier: Tier; slug: string | null; base: number; addons: { name: string; price: number }[]; total: number }) {
  const lines = [
    `Halo admin, saya sudah membuat pesanan *${o.code}*.`,
    "",
    `*${o.product}* — ${TIER_INFO[o.tier].name.id}: ${formatRupiah(o.base)}`,
    ...(o.addons.length ? ["Layanan tambahan:", ...o.addons.map((a) => `• ${a.name}: ${formatRupiah(a.price)}`)] : []),
    `*Total: ${formatRupiah(o.total)}*`,
  ];
  if (o.slug) lines.push("", `Alamat undangan: zars.my.id/u/${o.slug}`);
  return lines.join("\n");
}
