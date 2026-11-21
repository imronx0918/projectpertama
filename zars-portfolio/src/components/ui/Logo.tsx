import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/#home" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2 font-mono text-sm font-semibold tracking-tight", className)}>
      <span className="relative grid h-7 w-7 place-items-center rounded-lg border border-accent/50 bg-accent/10 text-accent shadow-glow-sm transition group-hover:rotate-6">
        <span className="text-xs">{"</>"}</span>
      </span>
      <span>
        zars<span className="text-accent">.my.id</span>
      </span>
    </Link>
  );
}
