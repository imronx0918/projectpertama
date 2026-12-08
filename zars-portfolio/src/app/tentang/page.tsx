import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Skills } from "@/components/sections/Skills";
import { getPortfolioData } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = dict[await getLang()].about;
  return { title: t.title, description: t.heading, alternates: { canonical: "/tentang" } };
}

/** Profil lengkap penjual: bio, keahlian, dan riwayat. Beranda cukup memuat ringkasan Tentang. */
export default async function AboutPage() {
  const [{ profile, categories, projects, skills, experiences }, lang] = await Promise.all([getPortfolioData(), getLang()]);
  const fieldCount = categories.filter((c) => c.kind === "SKILL" && skills.some((s) => s.categoryId === c.id)).length;
  return (
    <SiteShell current="about" profile={profile}>
      <div className="pt-12">
        <About profile={profile} lang={lang} projectCount={projects.length} fieldCount={fieldCount} full />
      </div>
      <Skills categories={categories} skills={skills} lang={lang} />
      <Experience experiences={experiences} lang={lang} />
    </SiteShell>
  );
}
