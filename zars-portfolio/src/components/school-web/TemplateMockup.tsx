import { Lock } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const DOMAINS: Record<string, string> = {
  "nusantara-akademika": "smpn1harapanbangsa.sch.id",
  "cendekia-modern": "smkcendekia.sch.id",
  "al-mizan-terpadu": "almizan.sch.id",
  "adiluhung-prestise": "adiluhung.sch.id",
  "cakrawala-falak": "darulfalak.sch.id",
};

/** Bilah teks tiruan. */
const Bar = ({ w, c, h = 4, className }: { w: string; c: string; h?: number; className?: string }) => (
  <span className={cn("block rounded-full", className)} style={{ width: w, height: h, background: c }} />
);

/** Pratinjau mini website (murni CSS) dalam bingkai browser, warna sesuai template. */
export function TemplateMockup({ slug, className }: { slug: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-white/10 bg-[#0d0a0b] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]", className)} aria-hidden>
      <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
        <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
        <span className="h-2 w-2 rounded-full bg-[#28c840]" />
        <span className="ml-2 flex flex-1 items-center gap-1 truncate rounded-md bg-white/5 px-2 py-0.5 font-mono text-[9px] text-slate-400">
          <Lock size={8} className="shrink-0 text-emerald-400" /> {DOMAINS[slug] ?? "sekolah.sch.id"}
        </span>
      </div>
      <div className="aspect-[16/10]">{slug === "cendekia-modern" ? <Cendekia /> : slug === "al-mizan-terpadu" ? <AlMizan /> : slug === "adiluhung-prestise" ? <Adiluhung /> : slug === "cakrawala-falak" ? <Falak /> : <Nusantara />}</div>
    </div>
  );
}

function Adiluhung() {
  return (
    <div className="flex h-full flex-col bg-[#E9E8E4]">
      <div className="flex h-[12%] items-center justify-between px-[4%]">
        <span className="font-serif text-[11px] leading-none text-[#1B1416]">Adiluhung</span>
        <span className="h-2.5 w-10 bg-[#5A1226]" />
      </div>
      <div className="relative h-[66%]">
        <Image src="/school-demos/adiluhung/hero.webp" alt="" fill sizes="400px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B0A0F]/90 to-transparent" />
        <p className="absolute bottom-[9%] left-[4%] font-serif text-2xl leading-[0.95] text-white">
          Tempat ilmu
          <br />
          <em>berdiam</em>
        </p>
        <div className="absolute -bottom-[14%] right-[4%] w-[30%] space-y-1.5 bg-[#5A1226] p-[3%]">
          <Bar w="80%" c="#fff" h={4} />
          <Bar w="100%" c="#a86a79" h={2} />
          <Bar w="100%" c="#a86a79" h={2} />
        </div>
      </div>
      <div className="flex-1 space-y-1.5 px-[4%] pt-[4%]">
        <Bar w="52%" c="#1B1416" h={4} />
        <Bar w="38%" c="#1B1416" h={4} />
      </div>
    </div>
  );
}

function Falak() {
  return (
    <div className="flex h-full flex-col bg-[#0C2229]">
      <div className="flex h-[12%] items-center justify-between border-b border-white/15 px-[4%]">
        <span className="font-serif text-[10px] leading-none text-white">Darul Falak</span>
        <span className="h-2.5 w-9 border border-[#E0A27A]" />
      </div>
      <div className="relative flex-1 overflow-hidden">
        <svg viewBox="-100 -100 200 200" className="absolute -right-[12%] -top-[18%] w-[68%]" fill="none" stroke="#E0A27A">
          <circle r="96" strokeWidth="1.5" />
          <circle r="86" strokeDasharray="1 5" strokeWidth="6" />
          <circle r="72" stroke="#9DB8B8" strokeWidth="0.6" />
          <circle cy="-24" r="44" strokeWidth="3" />
          <path d="M-60-60L60 60" strokeWidth="2.5" />
          <circle r="5" fill="#E0A27A" />
        </svg>
        <p className="absolute bottom-[12%] left-[4%] font-serif text-xl leading-[1.05] text-white">
          Menghafal Kalam,
          <br />
          membaca langit
        </p>
      </div>
      <div className="flex h-[20%] items-center gap-[4%] border-t border-white/15 px-[4%]">
        <span className="h-4 w-4 rounded-full bg-[#F4EDE3]" />
        <Bar w="32%" c="#F4EDE3" h={4} />
        <Bar w="22%" c="#4d6a70" h={3} className="ml-auto" />
      </div>
    </div>
  );
}

function Nusantara() {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="h-[5%] bg-[#172554]" />
      <div className="flex h-[12%] items-center justify-between px-[4%]">
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3 rounded-b-full rounded-t-sm bg-[#1E3A8A]" />
          <Bar w="3.5rem" c="#1E3A8A" />
        </span>
        <span className="flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <Bar key={i} w="1.1rem" c="#94a3b8" h={3} />
          ))}
        </span>
      </div>
      <div className="relative flex h-[42%] items-center gap-[4%] bg-gradient-to-br from-[#1E3A8A] to-[#172554] px-[5%]">
        <div className="flex-1 space-y-1.5">
          <Bar w="40%" c="#93c5fd" h={3} />
          <Bar w="85%" c="#fff" h={7} />
          <Bar w="60%" c="#fff" h={7} />
          <span className="mt-2 flex gap-1.5">
            <span className="h-2.5 w-9 rounded-sm bg-white" />
            <span className="h-2.5 w-9 rounded-sm border border-white/60" />
          </span>
        </div>
        <div className="grid h-[70%] w-[32%] place-items-end rounded-md bg-[#DBEAFE]/90 p-1">
          <span className="h-[55%] w-full rounded-t-[40%] bg-[#1E3A8A]/80" />
        </div>
      </div>
      <div className="flex h-[7%] items-center gap-1.5 bg-[#DBEAFE] px-[4%]">
        <span className="h-2 w-6 rounded-sm bg-[#1E3A8A]" />
        <Bar w="70%" c="#3b82f6" h={2} />
      </div>
      <div className="grid flex-1 grid-cols-3 gap-[3%] p-[4%]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-1 rounded border border-slate-200 p-1">
            <span className="block h-[45%] rounded-sm bg-[#EFF6FF]" />
            <Bar w="80%" c="#1E3A8A" h={3} />
            <Bar w="60%" c="#cbd5e1" h={2} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Cendekia() {
  return (
    <div className="flex h-full flex-col bg-[#f3f4f6]">
      <div className="flex h-[12%] items-center justify-between bg-white px-[4%]">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rotate-45 rounded-[3px] bg-[#047857]" />
          <Bar w="3rem" c="#111827" />
        </span>
        <span className="h-2.5 w-10 rounded-full bg-[#D97706]" />
      </div>
      <div className="grid flex-1 grid-cols-6 grid-rows-4 gap-[2.5%] p-[3%]">
        <div className="col-span-4 row-span-2 space-y-1.5 rounded-md bg-gradient-to-br from-[#047857] to-[#064e3b] p-[5%]">
          <Bar w="35%" c="#fbbf24" h={3} />
          <Bar w="90%" c="#fff" h={6} />
          <Bar w="70%" c="#fff" h={6} />
          <span className="mt-1.5 flex gap-1.5">
            <span className="h-2.5 w-9 rounded-full bg-[#D97706]" />
            <span className="h-2.5 w-9 rounded-full border border-white/60" />
          </span>
        </div>
        <div className="col-span-2 row-span-1 rounded-md bg-white p-[8%]">
          <Bar w="50%" c="#047857" h={6} />
          <Bar w="80%" c="#d1d5db" h={2} className="mt-1" />
        </div>
        <div className="col-span-2 row-span-1 rounded-md bg-[#D97706] p-[8%]">
          <Bar w="45%" c="#fff" h={6} />
          <Bar w="75%" c="#fde68a" h={2} className="mt-1" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="col-span-2 row-span-2 space-y-1 rounded-md bg-white p-[6%]">
            <span className="block h-3 w-3 rounded bg-[#d1fae5]" />
            <Bar w="70%" c="#111827" h={3} />
            <Bar w="90%" c="#e5e7eb" h={2} />
            <Bar w="60%" c="#e5e7eb" h={2} />
          </div>
        ))}
      </div>
    </div>
  );
}

function AlMizan() {
  return (
    <div className="flex h-full flex-col bg-[#FAFAF9]">
      <div className="flex h-[12%] items-center justify-between bg-[#FAFAF9] px-[4%]">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rotate-45 border-2 border-[#B45309] bg-[#065F46]" />
          <Bar w="3.2rem" c="#065F46" />
        </span>
        <span className="h-2.5 w-10 rounded-full bg-[#B45309]" />
      </div>
      <div
        className="relative flex h-[48%] items-center justify-between overflow-hidden bg-[#065F46] px-[5%]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(251,191,36,0.25) 1px, transparent 0)", backgroundSize: "8px 8px" }}
      >
        <div className="flex-1 space-y-1.5">
          <Bar w="30%" c="#fbbf24" h={3} />
          <Bar w="80%" c="#fff" h={7} />
          <Bar w="55%" c="#fff" h={7} />
          <span className="mt-1.5 flex gap-1.5">
            <span className="h-2.5 w-9 rounded-full bg-[#B45309]" />
            <span className="h-2.5 w-9 rounded-full border border-[#fbbf24]/70" />
          </span>
        </div>
        <div className="h-[78%] w-[26%] rounded-t-full border-2 border-[#fbbf24]/60 bg-[#047857]" />
      </div>
      <div className="flex h-[10%] items-center gap-1.5 px-[4%]">
        {["#065F46", "#e7e5e4", "#e7e5e4", "#e7e5e4"].map((c, i) => (
          <span key={i} className="h-2.5 w-8 rounded-full" style={{ background: c }} />
        ))}
      </div>
      <div className="grid flex-1 grid-cols-4 gap-[2.5%] px-[4%] pb-[4%]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-1 rounded-md border border-[#e7e5e4] bg-white p-1">
            <span className="block h-2.5 w-2.5 rounded-full bg-[#fef3c7]" />
            <Bar w="80%" c="#065F46" h={3} />
            <Bar w="60%" c="#e7e5e4" h={2} />
          </div>
        ))}
      </div>
    </div>
  );
}
