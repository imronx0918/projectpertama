/**
 * Angka profil + keahlian kreatif (2026-12). Aman dijalankan berulang.
 * Jalankan: npx tsx --env-file=.env prisma/keahlian-2026-12.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const KATEGORI = [
  { slug: "grafis", name: "Desain Grafis", nameEn: "Graphic Design" },
  { slug: "video", name: "Editing Video", nameEn: "Video Editing" },
  { slug: "office", name: "Office", nameEn: "Office" },
];

// Expert hanya CorelDRAW & Word (permintaan pemilik); lainnya Advanced.
const KEAHLIAN = [
  { name: "CorelDRAW", cat: "grafis", level: "Expert", icon: "pen-tool", sortOrder: 1 },
  { name: "Adobe Photoshop", cat: "grafis", level: "Advanced", icon: "image", sortOrder: 2 },
  { name: "Affinity", cat: "grafis", level: "Advanced", icon: "palette", sortOrder: 3 },
  { name: "CapCut", cat: "video", level: "Advanced", icon: "clapperboard", sortOrder: 1 },
  { name: "Microsoft Word", cat: "office", level: "Expert", icon: "file-text", sortOrder: 1 },
  { name: "Microsoft Excel", cat: "office", level: "Advanced", icon: "file-spreadsheet", sortOrder: 2 },
];

async function main() {
  const id: Record<string, string> = {};
  for (const k of KATEGORI) {
    const c = await prisma.category.upsert({ where: { kind_slug: { kind: "SKILL", slug: k.slug } }, update: { name: k.name, nameEn: k.nameEn }, create: { kind: "SKILL", ...k } });
    id[k.slug] = c.id;
  }
  for (const { cat, ...s } of KEAHLIAN) {
    const data = { ...s, categoryId: id[cat] };
    const ada = await prisma.skill.findFirst({ where: { name: s.name } });
    if (ada) await prisma.skill.update({ where: { id: ada.id }, data });
    else await prisma.skill.create({ data });
  }
  await prisma.profile.update({ where: { id: 1 }, data: { yearsExperience: 2, projectsCompleted: 10 } });
  console.log(`keahlian ditulis ${KEAHLIAN.length}, profil: 2 tahun, 10+ proyek`);
}

main().finally(() => prisma.$disconnect());
