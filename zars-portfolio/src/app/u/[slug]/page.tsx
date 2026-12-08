import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pairName } from "@/invitations/format";
import { loadInvitation } from "@/invitations/service";
import { isTemplateKey } from "@/invitations/template-keys";
import { TEMPLATES } from "@/invitations/templates";
import { listWishes } from "@/invitations/wishes";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ to?: string }> };

/** Undangan yang boleh dilihat publik: demo, aktif, atau berakhir. Draf/nonaktif → 404. */
async function resolve(slug: string) {
  if (slug.startsWith("demo-")) {
    const key = slug.slice(5);
    if (!isTemplateKey(key)) return null;
    return { key, slug, id: null, content: TEMPLATES[key].demo(), state: "ACTIVE" as const };
  }
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null;
  const inv = await loadInvitation({ slug });
  if (!inv || !isTemplateKey(inv.templateKey) || (inv.state !== "ACTIVE" && inv.state !== "EXPIRED")) return null;
  return { key: inv.templateKey, slug, id: inv.id, content: inv.content, state: inv.state };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve((await params).slug);
  if (!r) return { robots: { index: false } };
  const [title, description] = [`${pairName(r.content)} — Undangan Pernikahan`, `Undangan pernikahan ${pairName(r.content)}`];
  const foto = r.content.foto.sampul || r.content.foto.galeri[0];
  return {
    title,
    description,
    // Pratinjau tautan di WhatsApp: foto sampul pasangan, bukan gambar zars.
    openGraph: { type: "website", siteName: "zars.my.id", url: `/u/${r.slug}`, title, description, images: foto ? [foto] : ["/og.jpg"] },
    robots: r.state === "ACTIVE" ? undefined : { index: false },
  };
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const r = await resolve((await params).slug);
  if (!r) notFound();
  if (r.state === "EXPIRED") {
    return (
      <div className="inv-klasik">
        <div className="ended" style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: 28 }}>{pairName(r.content)}</h1>
          <p>Undangan ini telah berakhir. Terima kasih atas doa dan kehadirannya.</p>
        </div>
      </div>
    );
  }
  const { Component } = TEMPLATES[r.key];
  const to = (await searchParams).to?.slice(0, 80).trim();
  const list = r.id ? await listWishes(r.id, { includeHidden: false }) : [];
  return <Component content={r.content} mode="full" guest={to || undefined} wishes={{ slug: r.slug, list }} />;
}
