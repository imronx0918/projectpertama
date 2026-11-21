import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { GithubIcon } from "@/components/icons/brand";
import { Logo } from "@/components/ui/Logo";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/constants";
import { getProfile, getProjectBySlug } from "@/lib/data";
import { hexToRgbChannels } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProjectBySlug((await params).slug);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.summary };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const [project, profile] = await Promise.all([getProjectBySlug(slug), getProfile()]);
  if (!project) notFound();

  const accentVars = {
    "--accent": hexToRgbChannels(profile.accentPrimary),
    "--accent-2": hexToRgbChannels(profile.accentSecondary, "16 185 129"),
  } as CSSProperties;

  return (
    <div style={accentVars} className="min-h-screen">
      <header className="container flex items-center justify-between py-6">
        <Logo />
        <Link href="/#projects" className="btn-ghost px-4 py-2 text-xs">
          <ArrowLeft size={14} /> All projects
        </Link>
      </header>

      <main className="container max-w-4xl pb-24 pt-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          {PROJECT_CATEGORIES[project.category as ProjectCategory] ?? project.category}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">{project.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-400">{project.summary}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <ExternalLink size={16} /> Live Preview
            </a>
          )}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <GithubIcon size={16} /> Repository
            </a>
          )}
        </div>

        <div className="group glass mt-10 overflow-hidden rounded-2xl">
          <ProjectCover thumbnail={project.thumbnail} title={project.title} category={project.category} className="aspect-[16/9]" />
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-[1fr_220px]">
          <article className="space-y-4 leading-relaxed text-slate-300">
            {project.description.split(/\n{2,}/).map((para, i) => (
              <p key={i} className="whitespace-pre-line">
                {para}
              </p>
            ))}
          </article>
          <aside>
            <h2 className="font-mono text-xs uppercase tracking-widest text-slate-500">Tech stack</h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {project.techStack.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
    </div>
  );
}
