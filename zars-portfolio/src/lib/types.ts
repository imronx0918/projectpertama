export type CategoryKind = "PROJECT" | "SKILL";

export type CategoryDTO = {
  id: string;
  kind: string;
  name: string;
  nameEn: string | null;
  slug: string;
  sortOrder: number;
};

export type ProfileDTO = {
  displayName: string;
  role: string;
  roleEn: string | null;
  roles: string;
  rolesEn: string;
  headline: string;
  headlineEn: string | null;
  tagline: string;
  taglineEn: string | null;
  bio: string;
  bioEn: string | null;
  avatarUrl: string | null;
  location: string | null;
  address: string | null;
  email: string | null;
  isAvailable: boolean;
  statusText: string;
  statusTextEn: string | null;
  whatsapp: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  behanceUrl: string | null;
  accentPrimary: string;
  accentSecondary: string;
  yearsExperience: number;
  projectsCompleted: number;
  paymentInfo: string | null;
  paymentInfoEn: string | null;
};

export type ProjectDTO = {
  id: string;
  title: string;
  titleEn: string | null;
  slug: string;
  categoryId: string;
  summary: string;
  summaryEn: string | null;
  description: string;
  descriptionEn: string | null;
  thumbnail: string | null;
  gallery: string[];
  videoUrl: string | null;
  techStack: string[];
  demoUrl: string | null;
  repoUrl: string | null;
  featured: boolean;
  sortOrder: number;
};

export type SkillDTO = {
  id: string;
  name: string;
  categoryId: string;
  level: string;
  icon: string;
  sortOrder: number;
};

export type ExperienceDTO = {
  id: string;
  type: string;
  role: string;
  roleEn: string | null;
  organization: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  description: string;
  descriptionEn: string | null;
  sortOrder: number;
};

export type ProductType = "DIGITAL" | "SERVICE";

/** Data produk untuk publik: path berkas privat tidak pernah ikut. */
export type ProductDTO = {
  id: string;
  type: string;
  slug: string;
  title: string;
  titleEn: string | null;
  summary: string;
  summaryEn: string | null;
  description: string;
  descriptionEn: string | null;
  price: number;
  thumbnail: string | null;
  gallery: string[];
  deliveryDays: number | null;
  briefHint: string | null;
  briefHintEn: string | null;
  category: string;
  demoUrl: string | null;
  customPrice: number | null;
  priceHemat: number | null;
  templateKey: string | null;
  isActive: boolean;
  sortOrder: number;
};

export type PortfolioData = {
  profile: ProfileDTO;
  categories: CategoryDTO[];
  projects: ProjectDTO[];
  skills: SkillDTO[];
  experiences: ExperienceDTO[];
  products: ProductDTO[];
};
