import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
}

export function SectionHeading({ eyebrow, title, subtitle, align = "center" }: SectionHeadingProps) {
  const alignment =
    align === "left" ? "text-left items-start" : align === "right" ? "text-right items-end" : "text-center items-center";
  return (
    <Reveal className={`mb-10 flex flex-col gap-2 ${alignment}`}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent">{eyebrow}</span>
      <h2 className="font-script text-5xl leading-tight text-ink sm:text-6xl">{title}</h2>
      {subtitle && <p className="max-w-md font-serif text-lg italic text-muted">{subtitle}</p>}
      <svg width="120" height="14" viewBox="0 0 120 14" className="mt-1 text-accent" aria-hidden>
        <path
          d="M2 7 C 20 -2, 40 16, 60 7 S 100 -2, 118 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </Reveal>
  );
}
