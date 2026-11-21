export const PROJECT_CATEGORIES = {
  WEB: "Web App",
  MOBILE: "Mobile App",
  SYSTEM: "DevOps & Server",
  IOT: "IoT & Hardware",
  DESIGN: "UI/UX Design",
} as const;

export const SKILL_CATEGORIES = {
  WEB: "Web & App Dev",
  SERVER: "Linux & Server",
  DESIGN: "UI/UX & Design",
  IOT: "IoT & Hardware",
} as const;

export const SKILL_LEVELS = ["Expert", "Advanced", "Intermediate", "Learning"] as const;

export const EXPERIENCE_TYPES = {
  WORK: "Career",
  EDUCATION: "Education",
  CERTIFICATION: "Certification",
} as const;

export type ProjectCategory = keyof typeof PROJECT_CATEGORIES;
export type SkillCategory = keyof typeof SKILL_CATEGORIES;
export type ExperienceType = keyof typeof EXPERIENCE_TYPES;

export const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;
