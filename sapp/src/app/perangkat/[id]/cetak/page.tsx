import { notFound } from "next/navigation";
import { getPerangkat } from "@/lib/repo/perangkat";
import { canAccessPerangkat, getSchoolConfig } from "@/lib/integration/adapter";
import { JENIS_DOKUMEN, type JenisDokumen, type UkuranKertas } from "@/lib/types";
import { PrintView } from "@/components/print/PrintView";

export const dynamic = "force-dynamic";

export default async function CetakPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params;
  const sp = await searchParams;
  const [p, sekolah] = await Promise.all([getPerangkat(id), getSchoolConfig()]);
  if (!p || !p.rancangan || !(await canAccessPerangkat(id))) notFound();
  const jenisList: JenisDokumen[] = sp.jenis && (JENIS_DOKUMEN as readonly string[]).includes(sp.jenis) ? [sp.jenis as JenisDokumen] : [...JENIS_DOKUMEN];
  const kertas: UkuranKertas = sp.kertas === "F4" ? "F4" : sekolah.kertasDefault;
  return <PrintView p={p} sekolah={sekolah} jenisList={jenisList} kertas={kertas} auto={sp.auto !== "0"} />;
}
