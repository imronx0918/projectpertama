import type { ReactNode } from "react";
import { SiteShell } from "@/components/SiteShell";
import type { ProfileDTO } from "@/lib/types";

/** Kerangka halaman hukum (S&K, Privasi): satu kolom, teks Indonesia sebagai versi yang berlaku. */
export function LegalPage({ title, updated, profile, children }: { title: string; updated: string; profile: ProfileDTO; children: ReactNode }) {
  return (
    <SiteShell profile={profile}>
      <article className="container max-w-3xl pb-24 pt-32 text-sm leading-relaxed text-slate-300 [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-crisp [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:text-crisp [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-accent2 [&_a:hover]:underline">
        <h1 className="section-title">{title}</h1>
        <p className="text-xs text-slate-500">Terakhir diperbarui: {updated}</p>
        {children}
      </article>
    </SiteShell>
  );
}
