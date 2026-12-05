export const SKILL_LEVELS = ["Expert", "Advanced", "Intermediate", "Learning"] as const;

export const EXPERIENCE_TYPES = {
  WORK: "Career",
  EDUCATION: "Education",
  CERTIFICATION: "Certification",
} as const;

export type ExperienceType = keyof typeof EXPERIENCE_TYPES;

/** Menu publik; label diambil dari dict.nav[key]. `href` dimulai "/" agar berfungsi dari halaman mana pun. */
export const NAV_ITEMS = [
  { key: "home", id: "home", href: "/#home" },
  { key: "about", id: "about", href: "/#about" },
  { key: "portfolio", id: "projects", href: "/#projects" },
  { key: "shop", id: "shop", href: "/shop" },
  { key: "schoolWeb", id: "website-sekolah", href: "/layanan/website-sekolah" },
  { key: "contact", id: "contact", href: "/#contact" },
] as const;

/** Kategori produk toko (tab katalog); label dari dict.shop.categories[key]. */
export const PRODUCT_CATEGORIES = ["undangan", "lembaga", "toko", "lainnya"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
