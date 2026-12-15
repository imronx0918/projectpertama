import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPerangkat } from "@/lib/repo/perangkat";
import { canAccessPerangkat, getSchoolConfig } from "@/lib/integration/adapter";
import { engineInfo } from "@/lib/ai/client";
import { Workspace } from "@/components/workspace/Workspace";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const p = (await canAccessPerangkat(id)) ? await getPerangkat(id) : null;
  return { title: p ? `${p.input.mapel} Kelas ${p.input.kelas}` : "Perangkat" };
}

export default async function PerangkatPage({ params }: P) {
  const { id } = await params;
  const [p, sekolah] = await Promise.all([getPerangkat(id), getSchoolConfig()]);
  if (!p || !(await canAccessPerangkat(id))) notFound();
  const engine = p.engine.startsWith("template") ? "template" : engineInfo().engine;
  return <Workspace initial={p} sekolah={sekolah} engine={engine} />;
}
