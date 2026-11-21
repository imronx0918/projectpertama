import type { CSSProperties } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { getPortfolioData } from "@/lib/data";
import { hexToRgbChannels } from "@/lib/utils";

// ISR: halaman di-cache & diperbarui tiap 5 menit, serta langsung
// di-revalidate oleh Server Actions admin (revalidatePath("/")).
export const revalidate = 300;

export default async function HomePage() {
  const { profile, projects, skills, experiences } = await getPortfolioData();

  // Warna aksen dari /admin/profile → CSS variables untuk Tailwind (accent / accent2)
  const accentVars = {
    "--accent": hexToRgbChannels(profile.accentPrimary, "56 189 248"),
    "--accent-2": hexToRgbChannels(profile.accentSecondary, "16 185 129"),
  } as CSSProperties;

  return (
    <div style={accentVars} className="relative min-h-screen">
      <Navbar available={profile.isAvailable} />
      <main>
        <Hero profile={profile} />
        <About profile={profile} skills={skills} projectCount={projects.length} />
        <Projects projects={projects} />
        <Experience experiences={experiences} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
