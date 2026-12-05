/** Kunci template tanpa komponen React — aman diimpor validator & server. */
export const TEMPLATE_KEYS = ["klasik", "zamrud"] as const;
export type TemplateKey = (typeof TEMPLATE_KEYS)[number];
export const TEMPLATE_NAMES: Record<TemplateKey, string> = { klasik: "Klasik (doodle merah)", zamrud: "Zamrud (Islami elegan)" };
/** Warna bawaan draf baru per template (bisa diubah pembeli di editor). */
export const TEMPLATE_THEMES: Record<TemplateKey, { utama: string; latar: string; tinta: string }> = {
  klasik: { utama: "#a8131c", latar: "#f7f4f0", tinta: "#2d2424" },
  zamrud: { utama: "#0f5b4a", latar: "#f7f2e7", tinta: "#1c2a26" },
};
export const isTemplateKey = (k: string | null | undefined): k is TemplateKey => (TEMPLATE_KEYS as readonly string[]).includes(k ?? "");
