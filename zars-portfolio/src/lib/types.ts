export type ProfileDTO = {
  displayName: string;
  role: string;
  headline: string;
  tagline: string;
  bio: string;
  avatarUrl: string | null;
  location: string | null;
  email: string | null;
  isAvailable: boolean;
  statusText: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  accentPrimary: string;
  accentSecondary: string;
  yearsExperience: number;
  projectsCompleted: number;
};

export type ProjectDTO = {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  thumbnail: string | null;
  techStack: string[];
  demoUrl: string | null;
  repoUrl: string | null;
  featured: boolean;
  sortOrder: number;
};

export type SkillDTO = {
  id: string;
  name: string;
  category: string;
  level: string;
  icon: string;
  sortOrder: number;
};

export type ExperienceDTO = {
  id: string;
  type: string;
  role: string;
  organization: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  description: string;
  sortOrder: number;
};

export type PortfolioData = {
  profile: ProfileDTO;
  projects: ProjectDTO[];
  skills: SkillDTO[];
  experiences: ExperienceDTO[];
};
