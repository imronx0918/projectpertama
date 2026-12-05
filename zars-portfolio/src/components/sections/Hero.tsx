import { ArrowDown, ArrowRight, MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";
import Hero3DLoader from "@/components/three/Hero3DLoader";
import { Reveal } from "@/components/ui/Reveal";
import { RotatingText } from "@/components/ui/RotatingText";
import { dict, pick, type Lang } from "@/lib/i18n";
import type { ProfileDTO } from "@/lib/types";
import { parseTags, whatsappLink } from "@/lib/utils";

/** Bagian setelah "—" (atau 2 kata terakhir) diberi gradien logo. */
function splitHeadline(headline: string): [string, string] {
  const dash = headline.split(/\s[—–-]\s/);
  if (dash.length > 1) return [`${dash[0]} — `, dash.slice(1).join(" — ")];
  const words = headline.split(" ");
  if (words.length < 4) return ["", headline];
  return [`${words.slice(0, -2).join(" ")} `, words.slice(-2).join(" ")];
}

export function Hero({ profile, lang }: { profile: ProfileDTO; lang: Lang }) {
  const t = dict[lang].hero;
  const [lead, highlight] = splitHeadline(pick(profile, "headline", lang));
  const roles = parseTags(lang === "en" && profile.rolesEn.trim() ? profile.rolesEn : profile.roles);
  const status = pick(profile, "statusText", lang) || (profile.isAvailable ? t.available : t.busy);

  return (
    <section id="home" className="relative isolate overflow-hidden pt-28 lg:pt-24">
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid bg-[size:44px_44px] mask-radial opacity-50" />
      <div aria-hidden className="absolute -left-40 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-accent/15 blur-[120px]" />
      <div aria-hidden className="absolute -right-20 bottom-0 -z-10 h-[360px] w-[360px] rounded-full bg-accent2/15 blur-[120px]" />

      <div className="container grid min-h-[calc(100svh-6rem)] items-center gap-6 pb-16 lg:grid-cols-12 lg:gap-4">
        <div className="lg:col-span-6">
          <Reveal>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-2.5 pr-3.5 text-xs text-slate-300 backdrop-blur">
              <span className="relative flex h-2 w-2">
                {profile.isAvailable && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-accent2" />}
                <span className={`relative h-2 w-2 rounded-full ${profile.isAvailable ? "bg-accent2" : "bg-slate-500"}`} />
              </span>
              {status}
            </span>
          </Reveal>

          <Reveal delay={0.05}>
            <p className="mt-6 text-sm text-slate-400">
              {t.hello} <span className="font-semibold text-crisp">{profile.displayName}</span>
            </p>
            {roles.length > 0 ? (
              <RotatingText items={roles} className="mt-1 block h-8 overflow-hidden text-lg font-semibold text-accent2 sm:text-xl" />
            ) : (
              <p className="mt-1 text-lg font-medium text-slate-300">{pick(profile, "role", lang)}</p>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-crisp sm:text-5xl xl:text-6xl">
              {lead}
              <span className="text-brand">{highlight}</span>
            </h1>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">{pick(profile, "tagline", lang)}</p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/#layanan" className="btn-primary px-6 py-3">
                {t.viewServices} <ArrowRight size={16} />
              </Link>
              {profile.whatsapp ? (
                <a href={whatsappLink(profile.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-ghost px-6 py-3">
                  <MessageCircle size={16} /> {t.consult}
                </a>
              ) : (
                <Link href="/#projects" className="btn-ghost px-6 py-3">
                  {t.viewWork}
                </Link>
              )}
            </div>
            {profile.location && (
              <p className="mt-8 inline-flex items-center gap-2 text-xs text-slate-500">
                <MapPin size={14} className="text-accent" /> {profile.location}
              </p>
            )}
          </Reveal>
        </div>

        <div className="relative h-[340px] sm:h-[440px] lg:col-span-6 lg:h-[600px]">
          <div aria-hidden className="absolute inset-[15%] rounded-full bg-accent/[0.08] blur-3xl" />
          <Hero3DLoader primary={profile.accentPrimary} secondary={profile.accentSecondary} />
        </div>
      </div>

      <a href="#layanan" aria-label={t.scroll} className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-slate-500 transition hover:text-accent lg:block">
        <ArrowDown size={18} className="animate-bounce" />
      </a>
    </section>
  );
}
