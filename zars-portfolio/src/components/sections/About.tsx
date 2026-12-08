import { ArrowRight, Briefcase, FolderOpen, Layers, Mail, MapPin, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { dict, pick, type Lang } from "@/lib/i18n";
import type { ProfileDTO } from "@/lib/types";
import { initials } from "@/lib/utils";

function StatCard({ icon: Icon, value, suffix, label, delay }: { icon: LucideIcon; value: number; suffix?: string; label: string; delay: number }) {
  return (
    <Reveal delay={delay} className="glass group relative overflow-hidden rounded-2xl p-6">
      <div aria-hidden className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent/10 blur-2xl transition group-hover:bg-accent/20" />
      <Icon size={20} className="text-accent2" strokeWidth={1.7} />
      <p className="mt-6 text-4xl font-bold tracking-tight text-crisp">
        <CountUp value={value} suffix={suffix} />
      </p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
    </Reveal>
  );
}

export function About({ profile, lang, projectCount, fieldCount, full = false }: { profile: ProfileDTO; lang: Lang; projectCount: number; fieldCount: number; full?: boolean }) {
  const t = dict[lang].about;
  return (
    <section id="about" className="relative bg-ink/40 py-24 sm:py-32">
      <div className="container">
        <Reveal className="max-w-2xl">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> {t.kicker}
          </span>
          <h2 className="section-title mt-4">{t.heading}</h2>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal className="glass relative overflow-hidden rounded-2xl p-6 sm:col-span-2 lg:row-span-2 lg:p-8">
            <div className="relative flex h-full flex-col">
              <div className="flex items-center gap-4">
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={profile.displayName} className="h-20 w-20 rounded-2xl border border-accent/40 object-cover shadow-glow" />
                ) : (
                  <span className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent2 text-2xl font-bold text-white shadow-glow">
                    {initials(profile.displayName)}
                  </span>
                )}
                <div>
                  <p className="text-xl font-semibold tracking-tight">{profile.displayName}</p>
                  <p className="text-sm text-slate-400">{pick(profile, "role", lang)}</p>
                </div>
              </div>
              <p className="mt-6 max-w-prose whitespace-pre-line leading-relaxed text-slate-300">{pick(profile, "bio", lang)}</p>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
                <ul className="space-y-1.5 text-xs text-slate-400">
                  {profile.location && (
                    <li className="flex items-center gap-2">
                      <MapPin size={13} className="text-accent" /> {profile.location}
                    </li>
                  )}
                  {profile.email && (
                    <li className="flex items-center gap-2">
                      <Mail size={13} className="text-accent" />
                      <a href={`mailto:${profile.email}`} className="hover:text-accent">
                        {profile.email}
                      </a>
                    </li>
                  )}
                </ul>
                <div className="flex flex-col items-end gap-3">
                  <SocialLinks profile={profile} />
                  {!full && (
                    <Link href="/tentang" className="inline-flex items-center gap-1 text-xs font-medium text-accent2 hover:underline">
                      {t.more} <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          <StatCard icon={FolderOpen} value={Math.max(profile.projectsCompleted, projectCount)} suffix="+" label={t.projects} delay={0.05} />
          <StatCard icon={Briefcase} value={profile.yearsExperience} label={t.years} delay={0.1} />
          <StatCard icon={Layers} value={fieldCount} label={t.fields} delay={0.15} />
          <Reveal delay={0.2} className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-accent2 p-6 text-white">
            <p className="text-sm font-medium opacity-90">{dict[lang].shopTeaser.kicker}</p>
            <p className="mt-2 text-lg font-bold leading-snug">{dict[lang].shopTeaser.title}</p>
            <Link href="/shop" className="mt-4 inline-flex rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold backdrop-blur hover:bg-white/30">
              {dict[lang].shopTeaser.cta} →
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
