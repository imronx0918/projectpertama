/**
 * Seed data awal (CONTOH lintas bidang, dwibahasa). Jalankan: npm run db:seed
 * Aman diulang: konten hanya dibuat bila tabelnya kosong; akun admin di-upsert dari .env.
 * Produk contoh dibuat NONAKTIF agar tidak bisa dibeli sebelum diganti pemilik.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { fallbackProfile, starterCategories, starterExperiences, starterProducts, starterProjects, starterSkills } from "../src/lib/fallback";
import { starterSchoolTemplates } from "../src/lib/school-templates";

const prisma = new PrismaClient();

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@zars.my.id").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "Admin";

  if (!password || password.length < 8) {
    throw new Error("ADMIN_PASSWORD wajib di-set di .env (minimal 8 karakter).");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, name },
    create: { email, name, passwordHash },
  });
  console.log(`✔ Admin siap: ${email}`);
}

async function seedProfile() {
  await prisma.profile.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, ...fallbackProfile },
  });
  console.log("✔ Profil");
}

async function categoryIds(kind: "PROJECT" | "SKILL") {
  const map = new Map<string, string>();
  for (const c of starterCategories.filter((c) => c.kind === kind)) {
    const row = await prisma.category.upsert({ where: { kind_slug: { kind, slug: c.slug } }, update: {}, create: c });
    map.set(c.slug, row.id);
  }
  return map;
}

async function seedProjects() {
  if ((await prisma.project.count()) > 0) return console.log("• Proyek sudah ada, dilewati");
  const ids = await categoryIds("PROJECT");
  for (const { categorySlug, gallery, techStack, ...p } of starterProjects) {
    await prisma.project.create({ data: { ...p, categoryId: ids.get(categorySlug)!, gallery: JSON.stringify(gallery), techStack: techStack.join(",") } });
  }
  console.log(`✔ ${starterProjects.length} proyek`);
}

async function seedSkills() {
  if ((await prisma.skill.count()) > 0) return console.log("• Skill sudah ada, dilewati");
  const ids = await categoryIds("SKILL");
  await prisma.skill.createMany({ data: starterSkills.map(({ categorySlug, ...s }) => ({ ...s, categoryId: ids.get(categorySlug)! })) });
  console.log(`✔ ${starterSkills.length} skill`);
}

async function seedExperiences() {
  if ((await prisma.experience.count()) > 0) return console.log("• Pengalaman sudah ada, dilewati");
  await prisma.experience.createMany({ data: starterExperiences });
  console.log(`✔ ${starterExperiences.length} pengalaman`);
}

async function seedProducts() {
  if ((await prisma.product.count()) > 0) return console.log("• Produk sudah ada, dilewati");
  await prisma.product.createMany({ data: starterProducts.map(({ gallery, ...p }) => ({ ...p, gallery: JSON.stringify(gallery), isActive: false })) });
  console.log(`✔ ${starterProducts.length} produk contoh (nonaktif)`);
}

/** Upsert per slug tanpa menimpa: harga/fitur yang sudah diubah dari /admin tetap aman saat seed diulang. */
async function seedSchoolTemplates() {
  let created = 0;
  for (const { features, highlights, ...t } of starterSchoolTemplates) {
    const exists = await prisma.schoolTemplate.findUnique({ where: { slug: t.slug }, select: { id: true } });
    if (exists) continue;
    await prisma.schoolTemplate.create({ data: { ...t, features: JSON.stringify(features), highlights: JSON.stringify(highlights) } });
    created++;
  }
  console.log(created ? `✔ ${created} template website sekolah` : "• Template website sekolah sudah ada, dilewati");
}

async function seedWelcomeMessage() {
  if ((await prisma.message.count()) > 0) return;
  await prisma.message.create({
    data: {
      name: "zars.my.id",
      email: "system@zars.my.id",
      subject: "Selamat datang di Admin Panel",
      body: "Ini contoh pesan masuk. Pesan dari form Contact akan muncul di sini. Tandai sudah dibaca atau hapus pesan ini.",
    },
  });
}

async function main() {
  await seedAdmin();
  await seedProfile();
  await seedProjects();
  await seedSkills();
  await seedExperiences();
  await seedProducts();
  await seedSchoolTemplates();
  await seedWelcomeMessage();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
