import { Clock, Mail, MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { dict, type Lang } from "@/lib/i18n";
import type { ProfileDTO } from "@/lib/types";
import { ContactForm } from "./ContactForm";

export function Contact({ profile, lang }: { profile: ProfileDTO; lang: Lang }) {
  const t = dict[lang].contact;
  const items = [
    profile.email && { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    profile.location && { icon: MapPin, label: t.location, value: profile.location },
    { icon: Clock, label: t.response, value: t.responseValue },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]" />
      <div className="container grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> {t.kicker}
          </span>
          <h2 className="section-title mt-4">{t.heading}</h2>
          <p className="mt-4 max-w-md leading-relaxed text-slate-400">{t.subtitle}</p>

          <ul className="mt-10 space-y-3">
            {items.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="glass flex items-center gap-4 rounded-xl p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
                  {href ? (
                    <a href={href} className="truncate text-sm text-crisp hover:text-accent">
                      {value}
                    </a>
                  ) : (
                    <p className="truncate text-sm text-crisp">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <SocialLinks profile={profile} className="mt-6" />
        </Reveal>

        <Reveal delay={0.1} className="relative lg:col-span-7">
          <ContactForm t={t} />
        </Reveal>
      </div>
    </section>
  );
}
