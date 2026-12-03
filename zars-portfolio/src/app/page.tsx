import type { CSSProperties } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { getPortfolioData } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { hexToRgbChannels } from "@/lib/utils";

// Dirender per permintaan: bahasa dibaca dari cookie (URL sama untuk ID & EN).

export default async function HomePage() {
  const [{ profile, projects, skills, experiences }, lang] = await Promise.all([getPortfolioData(), getLang()]);
  const t = dict[lang];

  // Warna aksen dari /admin/profile → CSS variables untuk Tailwind (accent / accent2)
  const accentVars = {
    "--accent": hexToRgbChannels(profile.accentPrimary, "230 33 41"),
    "--accent-2": hexToRgbChannels(profile.accentSecondary, "240 133 25"),
  } as CSSProperties;

  return (
    <div style={accentVars} className="relative min-h-screen">
      <Navbar lang={lang} t={t.nav} />
      <main>
        <Hero profile={profile} />
        <About profile={profile} skills={skills} projectCount={projects.length} />
        <Projects projects={projects} />
        <Experience experiences={experiences} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} t={t} />
    </div>
  );
}
