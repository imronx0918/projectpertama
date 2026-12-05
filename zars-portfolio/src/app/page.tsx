import { SiteShell } from "@/components/SiteShell";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Services } from "@/components/sections/Services";
import { Skills } from "@/components/sections/Skills";
import { getPortfolioData, getSchoolTemplates } from "@/lib/data";
import { getLang } from "@/lib/locale";

// Dirender per permintaan: bahasa dibaca dari cookie (URL sama untuk ID & EN).
export default async function HomePage() {
  const [{ profile, categories, projects, skills, experiences, products }, lang, schoolTemplates] = await Promise.all([getPortfolioData(), getLang(), getSchoolTemplates()]);
  const fieldCount = categories.filter((c) => c.kind === "SKILL" && skills.some((s) => s.categoryId === c.id)).length;

  return (
    <SiteShell profile={profile}>
      <Hero profile={profile} lang={lang} />
      <Services lang={lang} products={products} schoolTemplates={schoolTemplates} whatsapp={profile.whatsapp} />
      <Projects projects={projects} categories={categories} lang={lang} />
      <About profile={profile} lang={lang} projectCount={projects.length} fieldCount={fieldCount} />
      <Skills categories={categories} skills={skills} lang={lang} />
      <Experience experiences={experiences} lang={lang} />
      <Contact profile={profile} lang={lang} />
    </SiteShell>
  );
}
