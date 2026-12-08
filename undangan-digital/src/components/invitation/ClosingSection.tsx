"use client";

import { Heart } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import type { PublicSetting } from "@/lib/types";

export function ClosingSection({ s }: { s: PublicSetting }) {
  return (
    <section className="relative mx-auto max-w-2xl px-6 pb-40 pt-16 text-center">
      <Reveal>
        <div className="glass squircle px-7 py-10">
          <p className="text-sm leading-relaxed text-muted">{s.closingText}</p>
          <p className="mt-6 font-serif text-lg italic text-ink">Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.35em] text-muted">Kami yang berbahagia</p>
          <p className="mt-2 font-script text-6xl leading-tight text-accent">
            {s.groomNickname} &amp; {s.brideNickname}
          </p>
          <p className="mt-2 text-xs text-muted">Beserta keluarga besar kedua mempelai</p>
          {s.hashtag && <p className="mt-5 text-sm font-semibold text-accent">{s.hashtag}</p>}
        </div>
      </Reveal>
      <p className="mt-10 inline-flex items-center gap-1.5 text-[11px] text-muted/70">
        Dibuat dengan <Heart className="h-3 w-3 fill-accent text-accent" /> Undangan Digital 3D
      </p>
    </section>
  );
}
