import { Mail, MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { NAV_ITEMS } from "@/lib/constants";
import type { Dict } from "@/lib/i18n";
import type { ProfileDTO } from "@/lib/types";
import { whatsappLink } from "@/lib/utils";

export function Footer({ profile, t, onlinePay }: { profile: ProfileDTO; t: Pick<Dict, "nav" | "footer">; onlinePay: boolean }) {
  return (
    <footer className="relative border-t border-white/10 bg-zbg">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-zred to-zorange" />
      <div className="container flex flex-col items-center justify-between gap-6 py-10 md:flex-row">
        <div className="flex flex-col items-center gap-3 md:items-start">
          <Logo />
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-400 md:justify-start">
            {profile.whatsapp && (
              <li>
                <a href={whatsappLink(profile.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                  <MessageCircle size={13} /> {profile.whatsapp}
                </a>
              </li>
            )}
            {profile.email && (
              <li>
                <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-1.5 hover:text-white">
                  <Mail size={13} /> {profile.email}
                </a>
              </li>
            )}
            {profile.location && (
              <li className="inline-flex items-center gap-1.5">
                <MapPin size={13} /> {profile.location}
              </li>
            )}
          </ul>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} zars.my.id · {profile.displayName}. {t.footer.rights} {t.footer.built}
          </p>
          <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-500 md:justify-start">
            {(
              [
                ["/faq", t.footer.faq],
                ["/kontak", t.footer.contact],
                ["/syarat-ketentuan", t.footer.terms],
                ["/kebijakan-refund", t.footer.refund],
                ["/privasi", t.footer.privacy],
              ] as const
            ).map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-white">
                {label}
              </Link>
            ))}
          </p>
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-slate-400 md:justify-start">
            <span className="text-slate-500">{t.footer.payWith}</span>
            {(onlinePay ? t.footer.payOnline : t.footer.payManual).map((m) => (
              <span key={m} className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5">
                {m}
              </span>
            ))}
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-400">
          {NAV_ITEMS.map(({ key, href }) => (
            <Link key={key} href={href} className="hover:text-white">
              {t.nav[key]}
            </Link>
          ))}
        </nav>
        <SocialLinks profile={profile} />
      </div>
    </footer>
  );
}
