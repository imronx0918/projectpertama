import type { MetadataRoute } from "next";
import { getActiveProducts, getPortfolioData } from "@/lib/data";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id";

// Hanya halaman publik; undangan pelanggan (/u), demo (noindex), pesanan, keranjang & admin sengaja tidak dimasukkan.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ projects }, products] = await Promise.all([getPortfolioData(), getActiveProducts()]);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/shop/custom`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/layanan/website-sekolah`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/syarat-ketentuan`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/privasi`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/kebijakan-refund`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/tentang`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/kontak`, changeFrequency: "yearly", priority: 0.4 },
    ...products.map((p) => ({ url: `${base}/shop/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
