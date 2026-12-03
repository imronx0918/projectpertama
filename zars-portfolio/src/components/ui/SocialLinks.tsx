import { BehanceIcon, GithubIcon, InstagramIcon, LinkedinIcon, TiktokIcon, WhatsappIcon, YoutubeIcon } from "@/components/icons/brand";
import { whatsappLink } from "@/lib/utils";
import type { ProfileDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SocialLinks({ profile, className }: { profile: ProfileDTO; className?: string }) {
  const links = [
    { href: profile.whatsapp ? whatsappLink(profile.whatsapp) : null, label: "WhatsApp", Icon: WhatsappIcon },
    { href: profile.instagramUrl, label: "Instagram", Icon: InstagramIcon },
    { href: profile.youtubeUrl, label: "YouTube", Icon: YoutubeIcon },
    { href: profile.tiktokUrl, label: "TikTok", Icon: TiktokIcon },
    { href: profile.behanceUrl, label: "Behance", Icon: BehanceIcon },
    { href: profile.githubUrl, label: "GitHub", Icon: GithubIcon },
    { href: profile.linkedinUrl, label: "LinkedIn", Icon: LinkedinIcon },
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
            className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition hover:-translate-y-0.5 hover:border-accent/60 hover:text-accent"
          >
            <Icon size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}
