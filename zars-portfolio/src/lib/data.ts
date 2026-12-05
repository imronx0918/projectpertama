import "server-only";
import type { Category, Experience, Product, Profile, Project, SchoolTemplate, Skill } from "@prisma/client";
import { prisma } from "./prisma";
import {
  fallbackCategories, fallbackExperiences, fallbackProducts, fallbackProfile, fallbackProjects, fallbackSkills,
} from "./fallback";
import { parseJsonList } from "./json-list";
import { starterSchoolTemplates, type SchoolTemplateDTO } from "./school-templates";
import type { CategoryDTO, ExperienceDTO, PortfolioData, ProductDTO, ProfileDTO, ProjectDTO, SkillDTO } from "./types";
import { parseTags } from "./utils";

export function toProfileDTO(p: Profile): ProfileDTO {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, updatedAt, ...rest } = p;
  return rest;
}

export function toProjectDTO(p: Project): ProjectDTO {
  return {
    id: p.id,
    title: p.title,
    titleEn: p.titleEn,
    slug: p.slug,
    categoryId: p.categoryId,
    summary: p.summary,
    summaryEn: p.summaryEn,
    description: p.description,
    descriptionEn: p.descriptionEn,
    thumbnail: p.thumbnail,
    gallery: parseJsonList(p.gallery),
    videoUrl: p.videoUrl,
    techStack: parseTags(p.techStack),
    demoUrl: p.demoUrl,
    repoUrl: p.repoUrl,
    featured: p.featured,
    sortOrder: p.sortOrder,
  };
}

/** Berkas privat produk (filePath/fileName) sengaja tidak ikut. */
export function toProductDTO(p: Product): ProductDTO {
  return {
    id: p.id,
    type: p.type,
    slug: p.slug,
    title: p.title,
    titleEn: p.titleEn,
    summary: p.summary,
    summaryEn: p.summaryEn,
    description: p.description,
    descriptionEn: p.descriptionEn,
    price: p.price,
    thumbnail: p.thumbnail,
    gallery: parseJsonList(p.gallery),
    deliveryDays: p.deliveryDays,
    briefHint: p.briefHint,
    briefHintEn: p.briefHintEn,
    category: p.category,
    demoUrl: p.demoUrl,
    customPrice: p.customPrice,
    priceHemat: p.priceHemat,
    templateKey: p.templateKey,
    isActive: p.isActive,
    sortOrder: p.sortOrder,
  };
}

const toCategoryDTO = ({ createdAt, ...c }: Category): CategoryDTO => (void createdAt, c);
const toSkillDTO = ({ createdAt, ...s }: Skill): SkillDTO => (void createdAt, s);
const toExperienceDTO = ({ createdAt, ...e }: Experience): ExperienceDTO => (void createdAt, e);

const projectOrder = [{ featured: "desc" as const }, { sortOrder: "asc" as const }, { createdAt: "desc" as const }];
const productOrder = [{ sortOrder: "asc" as const }, { createdAt: "desc" as const }];

const fallbackData: PortfolioData = {
  profile: fallbackProfile,
  categories: fallbackCategories,
  projects: fallbackProjects,
  skills: fallbackSkills,
  experiences: fallbackExperiences,
  products: fallbackProducts,
};

/**
 * Ambil seluruh data halaman publik. Bagian yang kosong (atau DB belum siap) diganti starter content.
 * Proyek/skill fallback hanya dipakai bersama kategori fallback agar relasinya cocok.
 */
export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const [profile, categories, projects, skills, experiences, products] = await Promise.all([
      prisma.profile.findUnique({ where: { id: 1 } }),
      prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      prisma.project.findMany({ orderBy: projectOrder }),
      prisma.skill.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      prisma.experience.findMany({ orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }] }),
      prisma.product.findMany({ where: { isActive: true }, orderBy: productOrder }),
    ]);
    const useFbProjects = projects.length === 0;
    const useFbSkills = skills.length === 0;
    const cats = categories.map(toCategoryDTO);
    return {
      profile: profile ? toProfileDTO(profile) : fallbackProfile,
      categories: [
        ...cats.filter((c) => (c.kind === "PROJECT" ? !useFbProjects : !useFbSkills)),
        ...fallbackCategories.filter((c) => (c.kind === "PROJECT" ? useFbProjects : useFbSkills)),
      ],
      projects: useFbProjects ? fallbackProjects : projects.map(toProjectDTO),
      skills: useFbSkills ? fallbackSkills : skills.map(toSkillDTO),
      experiences: experiences.map(toExperienceDTO), // kosong = bagian Pengalaman disembunyikan
      products: products.map(toProductDTO),
    };
  } catch (error) {
    console.error("[data] Database tidak tersedia, memakai starter content:", (error as Error).message);
    return fallbackData;
  }
}

export async function getProfile(): Promise<ProfileDTO> {
  try {
    const profile = await prisma.profile.findUnique({ where: { id: 1 } });
    return profile ? toProfileDTO(profile) : fallbackProfile;
  } catch {
    return fallbackProfile;
  }
}

export async function getProjectBySlug(slug: string): Promise<{ project: ProjectDTO; category: CategoryDTO | null } | null> {
  try {
    if ((await prisma.project.count()) > 0) {
      const p = await prisma.project.findUnique({ where: { slug }, include: { category: true } });
      return p ? { project: toProjectDTO(p), category: toCategoryDTO(p.category) } : null;
    }
  } catch {
    // DB belum siap → cek starter content
  }
  const project = fallbackProjects.find((p) => p.slug === slug);
  return project ? { project, category: fallbackCategories.find((c) => c.id === project.categoryId) ?? null } : null;
}

/** Produk aktif untuk toko. DB kosong → tidak memakai produk contoh (contoh tak bisa dibeli). */
export async function getActiveProducts(): Promise<ProductDTO[]> {
  try {
    return (await prisma.product.findMany({ where: { isActive: true }, orderBy: productOrder })).map(toProductDTO);
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  try {
    const p = await prisma.product.findFirst({ where: { slug, isActive: true } });
    return p ? toProductDTO(p) : null;
  } catch {
    return null;
  }
}

export function toSchoolTemplateDTO(t: SchoolTemplate): SchoolTemplateDTO {
  return {
    id: t.id,
    name: t.name,
    slug: t.slug,
    tagline: t.tagline,
    targetAudience: t.targetAudience,
    themeColor: t.themeColor,
    oneTimePrice: t.oneTimePrice,
    annualPrice: t.annualPrice,
    badge: t.badge,
    features: parseJsonList(t.features),
    highlights: parseJsonList(t.highlights),
    sortOrder: t.sortOrder,
  };
}

const fallbackSchoolTemplates: SchoolTemplateDTO[] = starterSchoolTemplates.map(({ isActive, ...t }) => (void isActive, { id: `starter-${t.slug}`, ...t }));

/**
 * Template website sekolah yang aktif, terurut. Tabel kosong / DB belum siap → data awal,
 * agar katalog & demo tetap tampil sebelum seed. Semua dinonaktifkan admin → daftar kosong.
 */
export async function getSchoolTemplates(): Promise<SchoolTemplateDTO[]> {
  try {
    const rows = await prisma.schoolTemplate.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
    if (rows.length === 0) return fallbackSchoolTemplates;
    return rows.filter((t) => t.isActive).map(toSchoolTemplateDTO);
  } catch (error) {
    console.error("[data] Template sekolah memakai data awal:", (error as Error).message);
    return fallbackSchoolTemplates;
  }
}
