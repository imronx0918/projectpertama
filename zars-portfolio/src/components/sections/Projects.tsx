"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, PlayCircle, Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { dict, pick, type Lang } from "@/lib/i18n";
import type { CategoryDTO, ProjectDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

function ProjectCard({ project, category, lang }: { project: ProjectDTO; category?: CategoryDTO; lang: Lang }) {
  const t = dict[lang].portfolio;
  const title = pick(project, "title", lang);
  const shown = project.techStack.slice(0, 4);
  const rest = project.techStack.length - shown.length;
  return (
    <TiltCard className="glass group flex h-full flex-col overflow-hidden rounded-2xl transition-colors duration-300 hover:border-accent/50">
      <Link href={`/projects/${project.slug}`} className="relative block" style={{ transform: "translateZ(30px)" }} tabIndex={-1} aria-hidden>
        <ProjectCover thumbnail={project.thumbnail} title={title} categorySlug={category?.slug} className="h-48" />
        {project.featured && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-accent to-accent2 px-2 py-0.5 text-[10px] font-semibold text-white">
            <Star size={10} className="fill-white" /> {t.featured}
          </span>
        )}
        {project.videoUrl && <PlayCircle size={30} className="absolute bottom-3 left-3 text-white drop-shadow" />}
      </Link>

      <div className="flex flex-1 flex-col p-5" style={{ transform: "translateZ(20px)" }}>
        {category && <p className="text-[11px] font-semibold uppercase tracking-widest text-accent2">{pick(category, "name", lang)}</p>}
        <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight text-crisp">{title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">{pick(project, "summary", lang)}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {shown.map((x) => (
            <li key={x} className="chip">
              {x}
            </li>
          ))}
          {rest > 0 && <li className="chip text-slate-500">+{rest}</li>}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3.5 py-2 text-xs">
              <ExternalLink size={14} /> {t.demo}
            </a>
          )}
          <Link href={`/projects/${project.slug}`} className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-slate-300 transition hover:text-accent">
            {t.detail} <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </TiltCard>
  );
}

export function Projects({ projects, categories, lang }: { projects: ProjectDTO[]; categories: CategoryDTO[]; lang: Lang }) {
  const t = dict[lang].portfolio;
  const byId = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const tabs = useMemo(() => {
    const present = new Set(projects.map((p) => p.categoryId));
    return categories.filter((c) => c.kind === "PROJECT" && present.has(c.id));
  }, [projects, categories]);
  const [filter, setFilter] = useState<string>("ALL");
  const visible = filter === "ALL" ? projects : projects.filter((p) => p.categoryId === filter);

  return (
    <section id="projects" className="relative bg-ink/40 py-24 sm:py-32">
      <div className="container">
        <div className="flex flex-col gap-8">
          <Reveal className="max-w-2xl">
            <span className="section-label">
              <span className="h-px w-6 bg-accent" /> {t.kicker}
            </span>
            <h2 className="section-title mt-4">{t.heading}</h2>
            <p className="mt-4 text-slate-400">{t.subtitle}</p>
          </Reveal>

          {tabs.length > 1 && (
            <Reveal delay={0.1}>
              <div role="tablist" aria-label={t.title} className="glass inline-flex flex-wrap gap-1 rounded-xl p-1">
                {[{ id: "ALL", label: `${t.all} (${projects.length})` }, ...tabs.map((c) => ({ id: c.id, label: pick(c, "name", lang) }))].map(({ id, label }) => (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={filter === id}
                    onClick={() => setFilter(id)}
                    className={cn("relative min-h-9 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors", filter === id ? "text-white" : "text-slate-400 hover:text-crisp")}
                  >
                    {filter === id && (
                      <motion.span layoutId="project-filter" className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-accent to-accent2" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                    )}
                    {label}
                  </button>
                ))}
              </div>
            </Reveal>
          )}
        </div>

        <motion.ul layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((project) => (
              <motion.li key={project.id} layout initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }}>
                <ProjectCard project={project} category={byId.get(project.categoryId)} lang={lang} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {visible.length === 0 && <p className="mt-12 rounded-2xl border border-dashed border-slate-700 p-10 text-center text-sm text-slate-500">{t.empty}</p>}
      </div>
    </section>
  );
}
