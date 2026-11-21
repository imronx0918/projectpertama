import "server-only";
import type { Experience, Profile, Project, Skill } from "@prisma/client";
import { prisma } from "./prisma";
import { fallbackExperiences, fallbackProfile, fallbackProjects, fallbackSkills } from "./fallback";
import type { ExperienceDTO, PortfolioData, ProfileDTO, ProjectDTO, SkillDTO } from "./types";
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
    slug: p.slug,
    category: p.category,
    summary: p.summary,
    description: p.description,
    thumbnail: p.thumbnail,
    techStack: parseTags(p.techStack),
    demoUrl: p.demoUrl,
    repoUrl: p.repoUrl,
    featured: p.featured,
    sortOrder: p.sortOrder,
  };
}

const toSkillDTO = ({ createdAt, ...s }: Skill): SkillDTO => (void createdAt, s);
const toExperienceDTO = ({ createdAt, ...e }: Experience): ExperienceDTO => (void createdAt, e);

const projectOrder = [{ featured: "desc" as const }, { sortOrder: "asc" as const }, { createdAt: "desc" as const }];

/**
 * Ambil seluruh data halaman publik. Setiap bagian yang kosong (atau DB belum siap)
 * otomatis diganti starter content agar tampilan tetap penuh.
 */
export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const [profile, projects, skills, experiences] = await Promise.all([
      prisma.profile.findUnique({ where: { id: 1 } }),
      prisma.project.findMany({ orderBy: projectOrder }),
      prisma.skill.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] }),
      prisma.experience.findMany({ orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }] }),
    ]);
    return {
      profile: profile ? toProfileDTO(profile) : fallbackProfile,
      projects: projects.length ? projects.map(toProjectDTO) : fallbackProjects,
      skills: skills.length ? skills.map(toSkillDTO) : fallbackSkills,
      experiences: experiences.length ? experiences.map(toExperienceDTO) : fallbackExperiences,
    };
  } catch (error) {
    console.error("[data] Database tidak tersedia, memakai starter content:", (error as Error).message);
    return {
      profile: fallbackProfile,
      projects: fallbackProjects,
      skills: fallbackSkills,
      experiences: fallbackExperiences,
    };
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

export async function getProjectBySlug(slug: string): Promise<ProjectDTO | null> {
  try {
    const count = await prisma.project.count();
    if (count > 0) {
      const project = await prisma.project.findUnique({ where: { slug } });
      return project ? toProjectDTO(project) : null;
    }
  } catch {
    // DB belum siap → cek starter content
  }
  return fallbackProjects.find((p) => p.slug === slug) ?? null;
}
