"use client";

// Ilustrasi pengganti foto (SVG/CSS murni): selalu ter-render tanpa URL gambar eksternal.
import { MapPin, Navigation, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type AvatarVariant = "plain" | "peci" | "hijab";

/** Avatar ilustrasi tanpa wajah (gaya flat) untuk kepala sekolah, guru, pengurus, alumni. */
export function PersonAvatar({
  variant = "plain",
  bg = "#DBEAFE",
  shirt = "#1E3A8A",
  skin = "#E2B08C",
  hair = "#1F2937",
  label,
  className,
}: {
  variant?: AvatarVariant;
  bg?: string;
  shirt?: string;
  skin?: string;
  hair?: string;
  label?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMax slice" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect width="120" height="120" fill={bg} />
      <circle cx="96" cy="20" r="30" fill="#fff" opacity="0.18" />
      <path d="M14 120c2-26 22-38 46-38s44 12 46 38z" fill={shirt} />
      {variant === "hijab" ? (
        <>
          <path d="M60 22c-20 0-28 16-27 33 1 19 10 38 27 42 17-4 26-23 27-42 1-17-7-33-27-33z" fill={hair} />
          <path d="M28 120c3-20 14-30 32-29 18-1 29 9 32 29z" fill={hair} />
          <ellipse cx="60" cy="55" rx="15" ry="18" fill={skin} />
        </>
      ) : (
        <>
          <path d="M52 74h16v12l-8 8-8-8z" fill={skin} />
          <path d="M48 84l12 14 12-14" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="60" cy="52" rx="17" ry="20" fill={skin} />
          {variant === "peci" ? (
            <path d="M42 41l1-14c11-5 23-5 34 0l1 14c-12-4-24-4-36 0z" fill={hair} />
          ) : (
            <path d="M43 50c-2-16 7-22 17-22 12 0 20 6 17 22-2-7-8-11-17-11s-15 4-17 11z" fill={hair} />
          )}
        </>
      )}
    </svg>
  );
}

const HILLS = [
  ["M0 185Q100 140 200 178T400 168V250H0Z", "M0 214Q120 178 240 208T400 202V250H0Z", 318, 62],
  ["M0 170Q90 200 190 168T400 182V250H0Z", "M0 220Q140 190 260 216T400 210V250H0Z", 86, 58],
  ["M0 196Q140 150 260 186T400 160V250H0Z", "M0 206Q90 186 200 214T400 196V250H0Z", 210, 48],
] as const;

/** "Foto" ilustratif: gradasi + bukit + ikon. `v` memvariasikan komposisi. */
export function Scene({
  icon: Icon,
  from,
  to,
  v = 0,
  className,
  iconClassName,
  children,
}: {
  icon: LucideIcon;
  from: string;
  to: string;
  v?: number;
  className?: string;
  iconClassName?: string;
  children?: React.ReactNode;
}) {
  const [back, front, sx, sy] = HILLS[v % HILLS.length]!;
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle cx={sx} cy={sy} r="34" fill="#fff" fillOpacity="0.16" />
        <circle cx={sx} cy={sy} r="58" fill="#fff" fillOpacity="0.06" />
        <path d={back} fill="#fff" fillOpacity="0.12" />
        <path d={front} fill="#000" fillOpacity="0.12" />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={30 + i * 22} cy={36 + (i % 2) * 10} r="2" fill="#fff" fillOpacity="0.25" />
        ))}
      </svg>
      <span className="absolute inset-0 grid place-items-center" aria-hidden>
        <span className={cn("grid h-14 w-14 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-[2px] sm:h-16 sm:w-16", iconClassName)}>
          <Icon className="h-7 w-7 text-white sm:h-8 sm:w-8" strokeWidth={1.5} />
        </span>
      </span>
      {children}
    </div>
  );
}

/** Tanda tangan digital bergaya tulisan tangan. */
export function Signature({ color = "#1E3A8A", className }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 180 60" className={className} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 42c10-22 22-30 24-18s-10 22-4 22 14-24 20-24-4 22 4 22 10-18 16-18-2 16 4 16 12-30 20-30-10 32-2 32 14-14 18-20" />
      <path d="M96 30c6-6 12-4 10 4s-6 10 0 8 14-12 22-12-2 12 6 10 16-10 24-12" />
      <path d="M30 52c30-4 70-6 120-3" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Peta lokasi: ilustrasi ringan yang selalu tampil; peta Google interaktif dimuat saat diminta
 * (hemat kuota & tidak bergantung layanan luar saat halaman dibuka).
 */
export function MapPanel({ query, label, pinColor = "#DC2626", className }: { query: string; label: string; pinColor?: string; className?: string }) {
  const [live, setLive] = useState(false);
  if (live) {
    return (
      <div className={cn("relative overflow-hidden rounded-xl bg-gray-200", className)}>
        <iframe
          title={`Peta lokasi ${label}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-[#EEF2E6]", className)}>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect width="400" height="240" fill="#EEF2E6" />
        <path d="M-10 170C60 150 110 196 190 176S320 120 410 136" stroke="#BFDBFE" strokeWidth="16" fill="none" />
        <rect x="24" y="22" width="86" height="56" rx="6" fill="#D9F99D" opacity="0.7" />
        <rect x="270" y="168" width="110" height="54" rx="6" fill="#D9F99D" opacity="0.7" />
        {[[140, 26, 70, 44], [228, 30, 60, 50], [300, 22, 80, 60], [30, 100, 70, 40], [230, 96, 54, 40], [40, 190, 80, 36]].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill="#fff" stroke="#E5E7EB" />
        ))}
        <path d="M0 88H400M126 0V240M214 0V240M0 150H400" stroke="#fff" strokeWidth="12" />
        <path d="M0 88H400M126 0V240M214 0V240M0 150H400" stroke="#F3D27A" strokeWidth="1.5" strokeDasharray="6 6" />
        <rect x="132" y="96" width="76" height="48" rx="6" fill="#fff" stroke={pinColor} strokeWidth="2" />
      </svg>
      <span className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-full" aria-hidden>
        <span className="absolute left-1/2 top-full h-3 w-8 -translate-x-1/2 rounded-full bg-black/15 blur-[2px]" />
        <MapPin size={36} fill={pinColor} className="relative text-white drop-shadow" strokeWidth={1.5} />
      </span>
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-lg bg-white/95 p-2 pl-3 text-gray-800 shadow-md">
        <span className="min-w-0 truncate text-xs font-semibold">{label}</span>
        <button
          type="button"
          onClick={() => setLive(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-gray-900 px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-gray-700"
        >
          <Navigation size={12} /> Muat peta interaktif
        </button>
      </div>
    </div>
  );
}
