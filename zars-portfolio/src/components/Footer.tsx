import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { NAV_ITEMS } from "@/lib/constants";
import type { Dict } from "@/lib/i18n";
import type { ProfileDTO } from "@/lib/types";

export function Footer({ profile, t }: { profile: ProfileDTO; t: Pick<Dict, "nav" | "footer"> }) {
  return (
    <footer className="relative border-t border-white/10 bg-zbg">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-zred to-zorange" />
      <div className="container flex flex-col items-center justify-between gap-6 py-10 md:flex-row">
        <div className="flex flex-col items-center gap-3 md:items-start">
          <Logo />
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {profile.displayName}. {t.footer.rights} {t.footer.built}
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
