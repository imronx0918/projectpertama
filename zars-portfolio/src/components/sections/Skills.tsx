import { Reveal } from "@/components/ui/Reveal";
import { dict, pick, type Lang } from "@/lib/i18n";
import { getSkillIcon } from "@/lib/icons";
import type { CategoryDTO, SkillDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

const LEVEL_STYLE: Record<string, string> = {
  Expert: "border-accent2/40 bg-accent2/10 text-accent2",
  Advanced: "border-accent/40 bg-accent/10 text-accent",
  Intermediate: "border-slate-600 bg-slate-800/60 text-slate-300",
  Learning: "border-slate-700 bg-transparent text-slate-400",
};

export function Skills({ categories, skills, lang }: { categories: CategoryDTO[]; skills: SkillDTO[]; lang: Lang }) {
  const t = dict[lang].skills;
  const groups = categories
    .filter((c) => c.kind === "SKILL")
    .map((c) => ({ c, items: skills.filter((s) => s.categoryId === c.id) }))
    .filter((g) => g.items.length);
  if (!groups.length) return null;

  return (
    <section id="skills" className="relative py-24 sm:py-32">
      <div className="container">
        <Reveal className="max-w-2xl">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> {t.kicker}
          </span>
          <h2 className="section-title mt-4">{t.heading}</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {groups.map(({ c, items }, gi) => (
            <Reveal key={c.id} delay={0.05 * gi} className="glass rounded-2xl p-6">
              <h3 className="flex items-center gap-3 font-semibold tracking-tight">
                <span className="h-5 w-1.5 -skew-x-12 rounded-sm bg-gradient-to-b from-accent to-accent2" />
                {pick(c, "name", lang)}
              </h3>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {items.map((skill) => {
                  const Icon = getSkillIcon(skill.icon);
                  return (
                    <li key={skill.id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-obsidian/50 px-3 py-2.5 transition hover:border-accent/40">
                      <Icon size={16} className="shrink-0 text-accent2" strokeWidth={1.8} />
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-200">{skill.name}</span>
                      <span className={cn("rounded border px-1.5 py-px text-[10px]", LEVEL_STYLE[skill.level] ?? LEVEL_STYLE.Intermediate)}>{skill.level}</span>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
