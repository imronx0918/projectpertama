import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GithubIcon } from "@/components/icons/brand";
import { SiteShell } from "@/components/SiteShell";
import { Gallery } from "@/components/ui/Gallery";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { VideoEmbed } from "@/components/ui/VideoEmbed";
import { getProjectBySlug } from "@/lib/data";
import { dict, pick } from "@/lib/i18n";
import { getLang } from "@/lib/locale";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [found, lang] = await Promise.all([getProjectBySlug((await params).slug), getLang()]);
  if (!found) return { title: dict[lang].portfolio.empty };
  const p = found.project;
  const [title, description] = [pick(p, "title", lang), pick(p, "summary", lang)];
  return { title, description, openGraph: { type: "website", siteName: "zars.my.id", url: `/projects/${p.slug}`, title, description, images: p.thumbnail ? [p.thumbnail] : ["/og.jpg"] } };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const [found, lang] = await Promise.all([getProjectBySlug(slug), getLang()]);
  if (!found) notFound();
  const { project, category } = found;
  const t = dict[lang].portfolio;
  const title = pick(project, "title", lang);

  return (
    <SiteShell current="projects">
      <div className="container max-w-4xl pb-24 pt-32">
        <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-accent2">
          <ArrowLeft size={15} /> {t.back}
        </Link>
        {category && <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-accent2">{pick(category, "name", lang)}</p>}
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-400">{pick(project, "summary", lang)}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <ExternalLink size={16} /> {t.demo}
            </a>
          )}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <GithubIcon size={16} /> {t.repo}
            </a>
          )}
        </div>

        {project.videoUrl ? (
          <div className="mt-10">
            <VideoEmbed url={project.videoUrl} title={title} />
          </div>
        ) : (
          <div className="group glass mt-10 overflow-hidden rounded-2xl">
            <ProjectCover thumbnail={project.thumbnail} title={title} categorySlug={category?.slug} className="aspect-[16/9]" />
          </div>
        )}

        <div className="mt-12 grid gap-10 md:grid-cols-[1fr_220px]">
          <article className="space-y-4 leading-relaxed text-slate-300">
            {pick(project, "description", lang)
              .split(/\n{2,}/)
              .map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
          </article>
          {project.techStack.length > 0 && (
            <aside>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">{t.tools}</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.techStack.map((x) => (
                  <li key={x} className="chip">
                    {x}
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>

        {project.gallery.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold">{t.gallery}</h2>
            <div className="mt-5">
              <Gallery images={project.gallery} title={title} closeLabel={dict[lang].common.close} />
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
