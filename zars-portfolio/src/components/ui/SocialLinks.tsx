import { GithubIcon, InstagramIcon, LinkedinIcon, TiktokIcon } from "@/components/icons/brand";
import type { ProfileDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SocialLinks({ profile, className }: { profile: ProfileDTO; className?: string }) {
  const links = [
    { href: profile.githubUrl, label: "GitHub", Icon: GithubIcon },
    { href: profile.linkedinUrl, label: "LinkedIn", Icon: LinkedinIcon },
    { href: profile.instagramUrl, label: "Instagram", Icon: InstagramIcon },
    { href: profile.tiktokUrl, label: "TikTok", Icon: TiktokIcon },
  ].filter((l) => l.href);

  if (!links.length) return null;
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href!}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-700/60 bg-slate-900/50 text-slate-400 transition hover:-translate-y-0.5 hover:border-accent/60 hover:text-accent"
          >
            <Icon size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}
