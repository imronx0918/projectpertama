"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Lock, Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { GithubIcon } from "@/components/icons/brand";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/constants";
import type { ProjectDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

function ProjectCard({ project }: { project: ProjectDTO }) {
  const shown = project.techStack.slice(0, 5);
  const rest = project.techStack.length - shown.length;
  return (
    <TiltCard className="glass flex flex-col overflow-hidden rounded-2xl transition-colors duration-300 hover:border-accent/50">
      <div className="relative" style={{ transform: "translateZ(30px)" }}>
        <ProjectCover thumbnail={project.thumbnail} title={project.title} category={project.category} className="h-48" />
        {project.featured && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md border border-accent2/40 bg-obsidian/80 px-2 py-0.5 font-mono text-[10px] text-accent2 backdrop-blur">
            <Star size={10} className="fill-accent2" /> Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5" style={{ transform: "translateZ(20px)" }}>
        <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
          {PROJECT_CATEGORIES[project.category as ProjectCategory] ?? project.category}
        </p>
        <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight text-crisp">{project.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">{project.summary}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {shown.map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
          {rest > 0 && <li className="chip text-slate-500">+{rest}</li>}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          {project.demoUrl ? (
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary px-3.5 py-2 text-xs">
              <ExternalLink size={14} /> Live Preview
            </a>
          ) : (
            <span title="Demo not publicly available" className="btn-ghost cursor-not-allowed px-3.5 py-2 text-xs opacity-50">
              <Lock size={13} /> Live Preview
            </span>
          )}
          {project.repoUrl ? (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3.5 py-2 text-xs">
              <GithubIcon size={14} /> Repository
            </a>
          ) : (
            <span title="Private repository" className="btn-ghost cursor-not-allowed px-3.5 py-2 text-xs opacity-50">
              <Lock size={13} /> Private Repo
            </span>
          )}
          <Link
            href={`/projects/${project.slug}`}
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-slate-300 transition hover:text-accent"
          >
            Details <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </TiltCard>
  );
}

export function Projects({ projects }: { projects: ProjectDTO[] }) {
  const categories = useMemo(() => {
    const present = new Set(projects.map((p) => p.category));
    return (Object.keys(PROJECT_CATEGORIES) as ProjectCategory[]).filter((c) => present.has(c));
  }, [projects]);
  const [filter, setFilter] = useState<"ALL" | ProjectCategory>("ALL");
  const visible = filter === "ALL" ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div className="container">
        <div className="flex flex-col gap-8">
          <Reveal className="max-w-2xl">
            <span className="section-label">
              <span className="h-px w-6 bg-accent" /> 02 · Projects
            </span>
            <h2 className="section-title mt-4">Selected work, shipped to production.</h2>
            <p className="mt-4 text-slate-400">Platforms, infrastructure, and devices — each built to be fast, observable, and easy to maintain.</p>
          </Reveal>

          <Reveal delay={0.1}>
            <div role="tablist" aria-label="Filter projects" className="glass inline-flex flex-wrap gap-1 rounded-xl p-1">
              {(["ALL", ...categories] as const).map((key) => (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={cn(
                    "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    filter === key ? "text-obsidian" : "text-slate-400 hover:text-crisp",
                  )}
                >
                  {filter === key && (
                    <motion.span layoutId="project-filter" className="absolute inset-0 -z-10 rounded-lg bg-accent" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                  )}
                  {key === "ALL" ? `All (${projects.length})` : PROJECT_CATEGORIES[key]}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <motion.ul layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((project) => (
              <motion.li
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3 }}
              >
                <ProjectCard project={project} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {visible.length === 0 && (
          <p className="mt-12 rounded-2xl border border-dashed border-slate-700 p-10 text-center font-mono text-sm text-slate-500">
            {"// no projects in this category yet"}
          </p>
        )}
      </div>
    </section>
  );
}
