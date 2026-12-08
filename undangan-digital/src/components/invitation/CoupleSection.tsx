"use client";

import { AtSign, Quote } from "lucide-react";
import { BlobFrame } from "@/components/ui/BlobFrame";
import { Reveal } from "@/components/ui/Reveal";
import type { PublicSetting } from "@/lib/types";

function Person({
  role,
  nickname,
  fullName,
  childOrder,
  father,
  mother,
  photo,
  instagram,
  align,
}: {
  role: "Putra" | "Putri";
  nickname: string;
  fullName: string;
  childOrder: string;
  father: string;
  mother: string;
  photo: string;
  instagram: string;
  align: "left" | "right";
}) {
  const right = align === "right";
  return (
    <div className={`flex flex-col items-center gap-6 md:flex-row ${right ? "md:flex-row-reverse md:text-right" : "md:text-left"} text-center`}>
      <Reveal x={right ? 60 : -60} rotate={right ? 4 : -4} className="w-56 shrink-0 sm:w-64">
        <BlobFrame src={photo} alt={fullName} reverse={right} />
      </Reveal>
      <Reveal delay={0.1} y={30} className={`max-w-sm ${right ? "md:mr-4" : "md:ml-4"}`}>
        <p className="font-script text-6xl leading-none text-accent">{nickname}</p>
        <h3 className="mt-3 font-display text-2xl font-semibold text-ink">{fullName}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {role} {childOrder} dari
          <br />
          <span className="font-semibold text-ink">Bapak {father}</span>
          <br />& <span className="font-semibold text-ink">Ibu {mother}</span>
        </p>
        {instagram && (
          <a
            href={`https://instagram.com/${instagram.replace(/^@/, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-soft mt-4 rounded-full px-4 py-2 text-xs"
          >
            <AtSign className="h-3.5 w-3.5" /> {instagram.replace(/^@/, "")}
          </a>
        )}
      </Reveal>
    </div>
  );
}

export function CoupleSection({ s }: { s: PublicSetting }) {
  return (
    <section id="mempelai" className="relative mx-auto max-w-5xl px-5 py-20">
      <Reveal className="mx-auto mb-16 max-w-xl text-center">
        <p className="font-serif text-2xl italic text-ink">{s.openingGreeting}</p>
        <div className="glass squircle relative mt-8 px-7 py-8">
          <Quote className="absolute -top-4 left-6 h-9 w-9 rounded-full bg-accent p-2 text-onaccent shadow-lg" />
          <p className="font-serif text-lg leading-relaxed text-ink/90">“{s.quoteText}”</p>
          {s.quoteSource && (
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-accent">{s.quoteSource}</p>
          )}
        </div>
        <p className="mt-8 text-sm leading-relaxed text-muted">{s.openingText}</p>
      </Reveal>

      <div className="flex flex-col gap-10 md:gap-4">
        <div className="md:mr-24">
          <Person
            role="Putra"
            nickname={s.groomNickname}
            fullName={s.groomFullName}
            childOrder={s.groomChildOrder}
            father={s.groomFather}
            mother={s.groomMother}
            photo={s.groomPhoto}
            instagram={s.groomInstagram}
            align="left"
          />
        </div>
        <Reveal scale={0.5} className="text-center">
          <span className="inline-block font-script text-8xl leading-none text-accent/80 animate-float-slow">&amp;</span>
        </Reveal>
        <div className="md:ml-24">
          <Person
            role="Putri"
            nickname={s.brideNickname}
            fullName={s.brideFullName}
            childOrder={s.brideChildOrder}
            father={s.brideFather}
            mother={s.brideMother}
            photo={s.bridePhoto}
            instagram={s.brideInstagram}
            align="right"
          />
        </div>
      </div>
    </section>
  );
}
