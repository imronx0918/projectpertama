import { Briefcase, FolderGit2, Layers, Mail, MapPin, type LucideIcon } from "lucide-react";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { SKILL_CATEGORIES, type SkillCategory } from "@/lib/constants";
import { getSkillIcon } from "@/lib/icons";
import type { ProfileDTO, SkillDTO } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

const LEVEL_STYLE: Record<string, string> = {
  Expert: "border-accent2/40 bg-accent2/10 text-accent2",
  Advanced: "border-accent/40 bg-accent/10 text-accent",
  Intermediate: "border-slate-600 bg-slate-800/60 text-slate-300",
  Learning: "border-amber-500/40 bg-amber-500/10 text-amber-300",
};

const CATEGORY_HINT: Record<SkillCategory, string> = {
  WEB: "frontend · backend · api",
  SERVER: "ops · infra · security",
  DESIGN: "interface · motion · 3d",
  IOT: "firmware · sensors · pcb",
};

function StatCard({ icon: Icon, value, suffix, label, delay }: { icon: LucideIcon; value: number; suffix?: string; label: string; delay: number }) {
  return (
    <Reveal delay={delay} className="glass group relative overflow-hidden rounded-2xl p-6">
      <div aria-hidden className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent/10 blur-2xl transition group-hover:bg-accent/20" />
      <Icon size={20} className="text-accent" strokeWidth={1.7} />
      <p className="mt-6 text-4xl font-semibold tracking-tight text-crisp">
        <CountUp value={value} suffix={suffix} />
      </p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
    </Reveal>
  );
}

export function About({ profile, skills, projectCount }: { profile: ProfileDTO; skills: SkillDTO[]; projectCount: number }) {
  const grouped = (Object.keys(SKILL_CATEGORIES) as SkillCategory[]).map((key) => ({
    key,
    label: SKILL_CATEGORIES[key],
    items: skills.filter((s) => s.category === key),
  }));

  return (
    <section id="about" className="relative bg-ink/40 py-24 sm:py-32">
      <div className="container">
        <Reveal className="max-w-2xl">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> 01 · About
          </span>
          <h2 className="section-title mt-4">Full-stack mindset, infrastructure discipline.</h2>
        </Reveal>

        {/* Bento grid */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal className="glass relative overflow-hidden rounded-2xl p-6 sm:col-span-2 lg:row-span-2 lg:p-8">
            <div aria-hidden className="absolute inset-0 bg-grid bg-[size:28px_28px] opacity-40 mask-fade-b" />
            <div className="relative flex h-full flex-col">
              <div className="flex items-center gap-4">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="h-20 w-20 rounded-2xl border border-accent/40 object-cover shadow-glow"
                  />
                ) : (
                  <span className="grid h-20 w-20 place-items-center rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/20 to-accent2/10 font-mono text-2xl font-semibold text-accent shadow-glow">
                    {initials(profile.displayName)}
                  </span>
                )}
                <div>
                  <p className="text-xl font-semibold tracking-tight">{profile.displayName}</p>
                  <p className="text-sm text-slate-400">{profile.role}</p>
                </div>
              </div>
              <p className="mt-6 max-w-prose leading-relaxed text-slate-300">{profile.bio}</p>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
                <ul className="space-y-1.5 font-mono text-xs text-slate-400">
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
                <SocialLinks profile={profile} />
              </div>
            </div>
          </Reveal>

          <StatCard icon={FolderGit2} value={Math.max(profile.projectsCompleted, projectCount)} suffix="+" label="Projects Completed" delay={0.05} />
          <StatCard icon={Briefcase} value={profile.yearsExperience} suffix="+" label="Years of Experience" delay={0.1} />
          <StatCard icon={Layers} value={skills.length} label="Technologies Mastered" delay={0.15} />

          <Reveal delay={0.2} className="glass rounded-2xl p-6 font-mono text-xs leading-6">
            <p className="text-slate-500"># system.status</p>
            <p>
              <span className="text-accent">availability</span>: <span className={profile.isAvailable ? "text-accent2" : "text-amber-300"}>{profile.isAvailable ? "open" : "busy"}</span>
            </p>
            <p>
              <span className="text-accent">mode</span>: <span className="text-slate-300">freelance · contract</span>
            </p>
            <p>
              <span className="text-accent">focus</span>: <span className="text-slate-300">web · infra · iot</span>
            </p>
            <p>
              <span className="text-accent">response</span>: <span className="text-slate-300">&lt; 24h</span>
            </p>
          </Reveal>

          {/* Tech stack per kategori */}
          {grouped.map((group, gi) => (
            <Reveal key={group.key} delay={0.05 * gi} className="glass rounded-2xl p-6 sm:col-span-2">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold tracking-tight">{group.label}</h3>
                <span className="font-mono text-[11px] text-slate-500">{CATEGORY_HINT[group.key]}</span>
              </div>
              {group.items.length ? (
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {group.items.map((skill) => {
                    const Icon = getSkillIcon(skill.icon);
                    return (
                      <li
                        key={skill.id}
                        className="flex items-center gap-3 rounded-xl border border-slate-800 bg-obsidian/50 px-3 py-2.5 transition hover:border-accent/40"
                      >
                        <Icon size={16} className="shrink-0 text-accent" strokeWidth={1.8} />
                        <span className="min-w-0 flex-1 truncate text-sm text-slate-200">{skill.name}</span>
                        <span className={cn("rounded border px-1.5 py-px font-mono text-[10px]", LEVEL_STYLE[skill.level] ?? LEVEL_STYLE.Intermediate)}>
                          {skill.level}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-5 rounded-xl border border-dashed border-slate-700 p-4 text-center font-mono text-xs text-slate-500">
                  {"// skills coming soon"}
                </p>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
