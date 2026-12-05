import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SCHOOL_DEMOS } from "@/components/school-demos";
import { DemoBar } from "@/components/school-demos/shared/DemoBar";
import { getProfile, getSchoolTemplates } from "@/lib/data";
import { isSchoolDemoSlug } from "@/lib/school-templates";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (!isSchoolDemoSlug(slug)) return null;
  const templates = await getSchoolTemplates();
  const current = templates.find((t) => t.slug === slug); // template nonaktif → 404
  return current ? { slug, templates, current } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).slug);
  if (!data) return { title: "Demo tidak ditemukan" };
  return {
    title: `Live Demo ${data.current.name} — Template Website Sekolah`,
    description: data.current.tagline,
    // Isi demo fiktif: jangan sampai muncul di hasil pencarian sebagai sekolah sungguhan.
    robots: { index: false, follow: true },
  };
}

export default async function SchoolDemoPage({ params }: Props) {
  const [data, profile] = await Promise.all([params.then((p) => load(p.slug)), getProfile()]);
  if (!data) notFound();
  const Demo = SCHOOL_DEMOS[data.slug];
  return (
    <>
      <DemoBar templates={data.templates} current={data.current} whatsapp={profile.whatsapp} />
      <Demo />
    </>
  );
}
