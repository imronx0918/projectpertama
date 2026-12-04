/** Kunci template tanpa komponen React — aman diimpor validator & server. */
export const TEMPLATE_KEYS = ["klasik"] as const;
export type TemplateKey = (typeof TEMPLATE_KEYS)[number];
export const TEMPLATE_NAMES: Record<TemplateKey, string> = { klasik: "Klasik (doodle merah)" };
export const isTemplateKey = (k: string | null | undefined): k is TemplateKey => (TEMPLATE_KEYS as readonly string[]).includes(k ?? "");
