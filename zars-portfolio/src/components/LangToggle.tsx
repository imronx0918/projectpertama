"use client";

import { useTransition } from "react";
import { setLang } from "@/app/actions/lang";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LangToggle({ lang, label }: { lang: Lang; label: string }) {
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label={label} className={cn("flex rounded-full border border-white/15 p-0.5 text-xs font-semibold", pending && "opacity-60")}>
      {(["id", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          disabled={pending}
          onClick={() => l !== lang && start(() => setLang(l))}
          className={cn("min-h-8 rounded-full px-2.5 uppercase transition", lang === l ? "bg-gradient-to-r from-zred to-zorange text-white" : "text-white/70 hover:text-white")}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
