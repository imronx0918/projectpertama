import { Logo } from "@/components/ui/Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import type { ProfileDTO } from "@/lib/types";

export function Footer({ profile }: { profile: ProfileDTO }) {
  return (
    <footer className="border-t border-slate-800/80 bg-obsidian">
      <div className="container flex flex-col items-center justify-between gap-6 py-10 sm:flex-row">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Logo />
          <p className="font-mono text-xs text-slate-500">
            © {new Date().getFullYear()} {profile.displayName} · Built with Next.js, Three.js & Prisma
          </p>
        </div>
        <SocialLinks profile={profile} />
      </div>
    </footer>
  );
}
