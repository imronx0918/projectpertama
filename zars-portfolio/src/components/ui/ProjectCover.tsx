import { Cpu, Globe, Palette, ServerCog, Smartphone, type LucideIcon } from "lucide-react";
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";

const CATEGORY_ICON: Record<string, LucideIcon> = {
  WEB: Globe,
  MOBILE: Smartphone,
  SYSTEM: ServerCog,
  IOT: Cpu,
  DESIGN: Palette,
};

/** Thumbnail proyek; jika kosong → cover prosedural (grid + ikon kategori) tanpa aset eksternal. */
export function ProjectCover({
  thumbnail,
  title,
  category,
  className,
}: {
  thumbnail: string | null;
  title: string;
  category: string;
  className?: string;
}) {
  if (thumbnail) {
    return (
      <div className={cn("relative overflow-hidden bg-ink", className)}>
        <img src={thumbnail} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
      </div>
    );
  }
  const Icon = CATEGORY_ICON[category] ?? Globe;
  const label = PROJECT_CATEGORIES[category as ProjectCategory] ?? category;
  return (
    <div className={cn("relative overflow-hidden bg-ink", className)} aria-hidden="true">
      <div className="absolute inset-0 bg-grid bg-[size:22px_22px] mask-radial" />
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />
      <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-accent2/15 blur-3xl" />
      <div className="absolute left-3 top-3 flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-slate-600" />
        <span className="h-2 w-2 rounded-full bg-slate-600" />
        <span className="h-2 w-2 rounded-full bg-slate-600" />
      </div>
      <div className="relative flex h-full flex-col items-center justify-center gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl border border-accent/40 bg-obsidian/70 text-accent shadow-glow transition duration-500 group-hover:-translate-y-1 group-hover:rotate-3">
          <Icon size={26} strokeWidth={1.6} />
        </span>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}
