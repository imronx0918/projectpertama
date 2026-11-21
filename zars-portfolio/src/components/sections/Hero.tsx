import { ArrowDown, ArrowRight, MapPin } from "lucide-react";
import Hero3DLoader from "@/components/three/Hero3DLoader";
import { Reveal } from "@/components/ui/Reveal";
import type { ProfileDTO } from "@/lib/types";

/** Bagian setelah "—" (atau 2 kata terakhir) diberi gradien aksen. */
function splitHeadline(headline: string): [string, string] {
  const dash = headline.split(/\s[—–-]\s/);
  if (dash.length > 1) return [`${dash[0]} — `, dash.slice(1).join(" — ")];
  const words = headline.split(" ");
  if (words.length < 4) return ["", headline];
  return [`${words.slice(0, -2).join(" ")} `, words.slice(-2).join(" ")];
}

export function Hero({ profile }: { profile: ProfileDTO }) {
  const [lead, highlight] = splitHeadline(profile.headline);

  return (
    <section id="home" className="relative isolate overflow-hidden pt-28 lg:pt-24">
      {/* latar: grid + cahaya */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid bg-[size:44px_44px] mask-radial opacity-70" />
      <div aria-hidden className="absolute -left-40 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-accent/10 blur-[120px]" />
      <div aria-hidden className="absolute -right-20 bottom-0 -z-10 h-[360px] w-[360px] rounded-full bg-accent2/10 blur-[120px]" />

      <div className="container grid min-h-[calc(100svh-6rem)] items-center gap-6 pb-16 lg:grid-cols-12 lg:gap-4">
        <div className="lg:col-span-6">
          <Reveal>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-slate-700/70 bg-slate-900/60 py-1 pl-2.5 pr-3.5 text-xs text-slate-300 backdrop-blur">
              <span className="relative flex h-2 w-2">
                {profile.isAvailable && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-accent2" />}
                <span className={`relative h-2 w-2 rounded-full ${profile.isAvailable ? "bg-accent2" : "bg-amber-400"}`} />
              </span>
              {profile.statusText}
            </span>
          </Reveal>

          <Reveal delay={0.05}>
            <p className="mt-6 font-mono text-sm text-accent">
              <span className="text-slate-500">~/zars $</span> whoami
              <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-accent/80" />
            </p>
            <p className="mt-1.5 text-lg font-medium text-slate-300">{profile.role}</p>
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-crisp sm:text-5xl xl:text-6xl">
              {lead}
              <span className="bg-gradient-to-r from-accent via-sky-300 to-accent2 bg-clip-text text-transparent">{highlight}</span>
            </h1>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">{profile.tagline}</p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn-primary px-6 py-3">
                Explore Projects <ArrowRight size={16} />
              </a>
              <a href="#contact" className="btn-ghost px-6 py-3">
                Contact Me
              </a>
            </div>
            {profile.location && (
              <p className="mt-8 inline-flex items-center gap-2 font-mono text-xs text-slate-500">
                <MapPin size={14} className="text-accent" /> {profile.location}
              </p>
            )}
          </Reveal>
        </div>

        <div className="relative h-[380px] sm:h-[460px] lg:col-span-6 lg:h-[620px]">
          <div aria-hidden className="absolute inset-[12%] rounded-full bg-accent/[0.06] blur-3xl" />
          <Hero3DLoader primary={profile.accentPrimary} secondary={profile.accentSecondary} />
          <p className="pointer-events-none absolute bottom-4 right-6 hidden font-mono text-[11px] text-slate-600 lg:block">
            drag to orbit · move to parallax
          </p>
        </div>
      </div>

      <a
        href="#about"
        aria-label="Scroll to About"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-slate-500 transition hover:text-accent lg:block"
      >
        <ArrowDown size={18} className="animate-bounce" />
      </a>
    </section>
  );
}
