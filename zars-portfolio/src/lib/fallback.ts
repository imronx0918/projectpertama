// Starter content: dipakai saat database kosong / belum siap,
// dan juga sebagai data awal `prisma/seed.ts`. Ganti lewat /admin.
import type { ExperienceDTO, ProfileDTO, ProjectDTO, SkillDTO } from "./types";

export const fallbackProfile: ProfileDTO = {
  displayName: "Zars",
  role: "Full-Stack Developer & System Architect",
  headline: "Engineering resilient systems — from silicon to cloud.",
  tagline:
    "I design and ship web platforms, Linux infrastructure, and IoT devices that stay fast, secure, and observable in production.",
  bio: "Indonesia-based developer who enjoys working across the whole stack: crafting interfaces in Next.js, hardening Nginx and Linux servers, and wiring ESP32 sensors into real-time dashboards. I care about clean architecture, measurable performance, and systems that are easy to operate at 3 AM.",
  avatarUrl: null,
  location: "Indonesia · Remote-friendly",
  email: "hello@zars.my.id",
  isAvailable: true,
  statusText: "Available for Projects",
  githubUrl: "https://github.com",
  linkedinUrl: "https://www.linkedin.com",
  instagramUrl: "https://www.instagram.com",
  tiktokUrl: "https://www.tiktok.com",
  accentPrimary: "#38BDF8",
  accentSecondary: "#10B981",
  yearsExperience: 5,
  projectsCompleted: 32,
};

type SeedProject = Omit<ProjectDTO, "id">;

export const starterProjects: SeedProject[] = [
  {
    title: "NodeWatch — Fleet Monitoring Console",
    slug: "nodewatch-fleet-monitoring",
    category: "SYSTEM",
    summary:
      "Real-time observability console for 40+ Ubuntu servers with alerting, uptime SLOs, and one-click log tailing.",
    description:
      "NodeWatch aggregates host metrics from Prometheus node exporters and streams them to a Next.js dashboard over WebSocket.\n\nIt ships with SLO-based alerting to Telegram, per-service uptime history, and a secure log tailing feature that proxies journalctl through short-lived signed tokens. Deployed with Docker Compose behind Nginx and Cloudflare.",
    thumbnail: null,
    techStack: ["Next.js", "Go", "Prometheus", "Grafana", "WebSocket", "Docker"],
    demoUrl: null,
    repoUrl: null,
    featured: true,
    sortOrder: 1,
  },
  {
    title: "KasirCloud — Multi-tenant POS SaaS",
    slug: "kasircloud-pos-saas",
    category: "WEB",
    summary:
      "Point-of-sale platform for Indonesian SMEs: offline-first cashier, inventory sync, and QRIS payment reconciliation.",
    description:
      "A multi-tenant SaaS where each outlet gets an isolated workspace, role-based access, and daily sales reports.\n\nThe cashier PWA keeps working offline and syncs through a conflict-free queue once the connection returns. Payments are reconciled automatically against QRIS settlement files.",
    thumbnail: null,
    techStack: ["Laravel", "Vue", "MySQL", "Redis", "PWA"],
    demoUrl: null,
    repoUrl: null,
    featured: true,
    sortOrder: 2,
  },
  {
    title: "AgroSense — IoT Greenhouse Controller",
    slug: "agrosense-iot-greenhouse",
    category: "IOT",
    summary:
      "ESP32 sensor mesh that monitors soil moisture and climate, then drives irrigation valves automatically.",
    description:
      "Custom PCB nodes built around the ESP32 publish temperature, humidity, and soil moisture readings over MQTT.\n\nNode-RED applies irrigation rules, InfluxDB stores time-series data, and a Grafana board gives farmers a live view from their phones. Firmware supports OTA updates and deep-sleep to run on solar power.",
    thumbnail: null,
    techStack: ["ESP32", "MQTT", "Node-RED", "InfluxDB", "Grafana", "KiCad"],
    demoUrl: null,
    repoUrl: null,
    featured: true,
    sortOrder: 3,
  },
  {
    title: "Homelab-as-Code",
    slug: "homelab-as-code",
    category: "SYSTEM",
    summary:
      "Reproducible Proxmox homelab: VMs, reverse proxy, backups, and TLS provisioned entirely from Git.",
    description:
      "Terraform provisions Proxmox VMs, Ansible roles harden Ubuntu and install services, and Traefik terminates TLS with automatic certificates.\n\nNightly restic backups are pushed off-site and verified with restore drills. Rebuilding the entire lab from zero takes about 25 minutes.",
    thumbnail: null,
    techStack: ["Proxmox", "Terraform", "Ansible", "Traefik", "Ubuntu"],
    demoUrl: null,
    repoUrl: null,
    featured: false,
    sortOrder: 4,
  },
  {
    title: "FieldOps — Offline Inspection App",
    slug: "fieldops-inspection-app",
    category: "MOBILE",
    summary:
      "Cross-platform app for field technicians to run checklists, capture geotagged photos, and sync when back online.",
    description:
      "Built with React Native and Expo, FieldOps stores inspections locally in SQLite and syncs to a Node.js API with resumable uploads.\n\nSupervisors review submissions on a web console with map clustering and PDF report export.",
    thumbnail: null,
    techStack: ["React Native", "Expo", "SQLite", "Node.js", "PostgreSQL"],
    demoUrl: null,
    repoUrl: null,
    featured: false,
    sortOrder: 5,
  },
  {
    title: "Obsidian UI — Dashboard Design System",
    slug: "obsidian-ui-design-system",
    category: "DESIGN",
    summary:
      "Dark-first design system with tokens, 60+ components, and data-dense patterns for admin dashboards.",
    description:
      "Designed in Figma with variables for color, spacing, and typography, then implemented as accessible React components on Radix primitives.\n\nIncludes documented patterns for tables, filters, empty states, and charts, all verified against WCAG AA contrast.",
    thumbnail: null,
    techStack: ["Figma", "Storybook", "Radix UI", "Tailwind CSS"],
    demoUrl: null,
    repoUrl: null,
    featured: false,
    sortOrder: 6,
  },
];

type SeedSkill = Omit<SkillDTO, "id">;

export const starterSkills: SeedSkill[] = [
  // Web & App Dev
  { name: "TypeScript", category: "WEB", level: "Expert", icon: "file-code", sortOrder: 1 },
  { name: "Next.js", category: "WEB", level: "Expert", icon: "triangle", sortOrder: 2 },
  { name: "React", category: "WEB", level: "Expert", icon: "atom", sortOrder: 3 },
  { name: "Node.js", category: "WEB", level: "Advanced", icon: "hexagon", sortOrder: 4 },
  { name: "Laravel", category: "WEB", level: "Advanced", icon: "flame", sortOrder: 5 },
  { name: "Prisma ORM", category: "WEB", level: "Advanced", icon: "database", sortOrder: 6 },
  { name: "PostgreSQL & MySQL", category: "WEB", level: "Advanced", icon: "database", sortOrder: 7 },
  { name: "React Native", category: "WEB", level: "Intermediate", icon: "smartphone", sortOrder: 8 },
  // Linux & Server
  { name: "Ubuntu Server", category: "SERVER", level: "Expert", icon: "terminal", sortOrder: 1 },
  { name: "Nginx", category: "SERVER", level: "Expert", icon: "server", sortOrder: 2 },
  { name: "Docker", category: "SERVER", level: "Advanced", icon: "container", sortOrder: 3 },
  { name: "PM2 & systemd", category: "SERVER", level: "Advanced", icon: "activity", sortOrder: 4 },
  { name: "Bash Scripting", category: "SERVER", level: "Advanced", icon: "square-terminal", sortOrder: 5 },
  { name: "Proxmox", category: "SERVER", level: "Intermediate", icon: "server-cog", sortOrder: 6 },
  { name: "Ansible", category: "SERVER", level: "Intermediate", icon: "workflow", sortOrder: 7 },
  { name: "Cloudflare", category: "SERVER", level: "Advanced", icon: "cloud", sortOrder: 8 },
  // UI/UX & Design
  { name: "Figma", category: "DESIGN", level: "Advanced", icon: "pen-tool", sortOrder: 1 },
  { name: "Design Systems", category: "DESIGN", level: "Advanced", icon: "component", sortOrder: 2 },
  { name: "Tailwind CSS", category: "DESIGN", level: "Expert", icon: "palette", sortOrder: 3 },
  { name: "Framer Motion", category: "DESIGN", level: "Advanced", icon: "sparkles", sortOrder: 4 },
  { name: "Three.js / R3F", category: "DESIGN", level: "Intermediate", icon: "box", sortOrder: 5 },
  // IoT & Hardware
  { name: "ESP32", category: "IOT", level: "Advanced", icon: "cpu", sortOrder: 1 },
  { name: "Arduino", category: "IOT", level: "Advanced", icon: "microchip", sortOrder: 2 },
  { name: "Raspberry Pi", category: "IOT", level: "Advanced", icon: "circuit-board", sortOrder: 3 },
  { name: "MQTT", category: "IOT", level: "Advanced", icon: "radio", sortOrder: 4 },
  { name: "Node-RED", category: "IOT", level: "Intermediate", icon: "network", sortOrder: 5 },
  { name: "KiCad PCB", category: "IOT", level: "Intermediate", icon: "cable", sortOrder: 6 },
];

type SeedExperience = Omit<ExperienceDTO, "id">;

const d = (iso: string) => new Date(`${iso}-01T00:00:00.000Z`);

export const starterExperiences: SeedExperience[] = [
  {
    type: "WORK",
    role: "Full-Stack Developer & System Architect",
    organization: "Freelance · zars.my.id",
    location: "Remote",
    startDate: d("2022-01"),
    endDate: null,
    description:
      "Architect and deliver end-to-end products for clients: Next.js platforms, REST/GraphQL APIs, hardened Ubuntu servers, CI/CD pipelines, and IoT integrations.",
    sortOrder: 1,
  },
  {
    type: "WORK",
    role: "Backend & Infrastructure Engineer",
    organization: "Logistics SaaS Startup",
    location: "Jakarta",
    startDate: d("2020-06"),
    endDate: d("2021-12"),
    description:
      "Built shipment-tracking microservices, migrated workloads to Docker, and cut median API latency by 43% through query tuning and Redis caching.",
    sortOrder: 2,
  },
  {
    type: "WORK",
    role: "IT Support & Network Administrator",
    organization: "Campus IT Center",
    location: "Indonesia",
    startDate: d("2019-01"),
    endDate: d("2020-05"),
    description:
      "Maintained 300+ endpoints, MikroTik routers, and Linux file servers; automated user provisioning with Bash and LDAP.",
    sortOrder: 3,
  },
  {
    type: "EDUCATION",
    role: "B.Sc. Informatics Engineering",
    organization: "State University · Indonesia",
    location: null,
    startDate: d("2016-08"),
    endDate: d("2020-08"),
    description:
      "Focused on distributed systems and embedded computing. Thesis: low-power LoRa sensor network for agricultural monitoring.",
    sortOrder: 4,
  },
  {
    type: "CERTIFICATION",
    role: "Linux Foundation Certified System Administrator (LFCS)",
    organization: "The Linux Foundation",
    location: null,
    startDate: d("2023-03"),
    endDate: null,
    description: "Performance-based exam covering system operations, networking, storage, and user management.",
    sortOrder: 5,
  },
  {
    type: "CERTIFICATION",
    role: "AWS Certified Cloud Practitioner",
    organization: "Amazon Web Services",
    location: null,
    startDate: d("2022-09"),
    endDate: null,
    description: "Cloud fundamentals: core AWS services, security, pricing, and the shared responsibility model.",
    sortOrder: 6,
  },
];

export const fallbackProjects: ProjectDTO[] = starterProjects.map((p, i) => ({ ...p, id: `starter-p${i}` }));
export const fallbackSkills: SkillDTO[] = starterSkills.map((s, i) => ({ ...s, id: `starter-s${i}` }));
export const fallbackExperiences: ExperienceDTO[] = starterExperiences.map((e, i) => ({ ...e, id: `starter-e${i}` }));
