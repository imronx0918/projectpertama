import { Award, Briefcase, GraduationCap, MapPin, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { dict, pick, type Lang } from "@/lib/i18n";
import type { ExperienceDTO } from "@/lib/types";
import { cn, formatPeriod } from "@/lib/utils";

const TYPE_ICON: Record<string, LucideIcon> = { WORK: Briefcase, EDUCATION: GraduationCap, CERTIFICATION: Award };

export function Experience({ experiences, lang }: { experiences: ExperienceDTO[]; lang: Lang }) {
  const t = dict[lang].experience;
  if (experiences.length === 0) return null;
  return (
    <section id="experience" className="relative py-24 sm:py-32">
      <div className="container">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="section-label justify-center">
            <span className="h-px w-6 bg-accent" /> {t.kicker}
          </span>
          <h2 className="section-title mt-4">{t.heading}</h2>
        </Reveal>

        <ol className="relative mx-auto mt-16 max-w-4xl">
          {/* garis timeline bercahaya */}
          <span
            aria-hidden
            className="absolute bottom-0 left-4 top-0 w-px bg-gradient-to-b from-accent via-accent/50 to-transparent shadow-[0_0_12px_rgb(var(--accent)/0.8)] md:left-1/2 md:-translate-x-1/2"
          />

          {experiences.map((exp, i) => {
            const Icon = TYPE_ICON[exp.type] ?? Briefcase;
            const right = i % 2 === 1;
            const current = exp.type !== "CERTIFICATION" && !exp.endDate;
            return (
              <Reveal as="li" key={exp.id} delay={0.04 * i} className={cn("relative mb-10 pl-14 last:mb-0 md:w-1/2", i > 0 && "md:-mt-24", right ? "md:ml-auto md:pl-12" : "md:pl-0 md:pr-12")}>
                {/* node pada garis */}
                <span
                  className={cn(
                    "absolute left-4 top-5 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-xl border bg-obsidian",
                    current ? "border-accent2/60 text-accent2 shadow-glow" : "border-accent/50 text-accent shadow-glow-sm",
                    right ? "md:left-0" : "md:left-full",
                  )}
                >
                  <Icon size={16} strokeWidth={1.8} />
                </span>

                <article className="glass rounded-2xl p-5 transition hover:border-accent/40 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip">{t[exp.type as "WORK" | "EDUCATION" | "CERTIFICATION"] ?? exp.type}</span>
                    <time className="font-mono text-xs text-slate-400">{formatPeriod(exp.startDate, exp.endDate, exp.type, lang)}</time>
                    {current && <span className="rounded border border-accent2/40 bg-accent2/10 px-1.5 text-[10px] text-accent2">{t.present}</span>}
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight">{pick(exp, "role", lang)}</h3>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-accent">
                    {exp.organization}
                    {exp.location && (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <MapPin size={12} /> {exp.location}
                      </span>
                    )}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{pick(exp, "description", lang)}</p>
                </article>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
