/**
 * Seed data awal bertema IT Developer & System Architect.
 * Jalankan: npm run db:seed  (aman dijalankan ulang — idempoten)
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { fallbackProfile, starterExperiences, starterProjects, starterSkills } from "../src/lib/fallback";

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

async function seedProjects() {
  for (const p of starterProjects) {
    const data = { ...p, techStack: p.techStack.join(",") };
    await prisma.project.upsert({ where: { slug: p.slug }, update: {}, create: data });
  }
  console.log(`✔ ${starterProjects.length} proyek`);
}

async function seedSkills() {
  if ((await prisma.skill.count()) > 0) return console.log("• Skill sudah ada, dilewati");
  await prisma.skill.createMany({ data: starterSkills });
  console.log(`✔ ${starterSkills.length} skill`);
}

async function seedExperiences() {
  if ((await prisma.experience.count()) > 0) return console.log("• Pengalaman sudah ada, dilewati");
  await prisma.experience.createMany({ data: starterExperiences });
  console.log(`✔ ${starterExperiences.length} pengalaman`);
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
  await seedWelcomeMessage();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
