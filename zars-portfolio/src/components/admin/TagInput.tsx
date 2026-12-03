"use client";

import { X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

/** Input chip untuk tech stack; nilai dikirim sebagai string dipisah koma. */
export function TagInput({ name, defaultValue = [], invalid }: { name: string; defaultValue?: string[]; invalid?: boolean }) {
  const [tags, setTags] = useState<string[]>(defaultValue);
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const parts = raw.split(",").map((t) => t.trim()).filter(Boolean);
    if (!parts.length) return;
    setTags((prev) => Array.from(new Set([...prev, ...parts])).slice(0, 20));
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && !draft && tags.length) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 focus-within:ring-2",
        invalid ? "border-red-400 focus-within:ring-red-500/20" : "border-slate-300 focus-within:border-red-500 focus-within:ring-red-500/20",
      )}
    >
      <input type="hidden" name={name} value={tags.join(",")} />
      {tags.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-slate-900 py-0.5 pl-2 pr-1 font-mono text-xs text-white">
          {tag}
          <button type="button" onClick={() => setTags((p) => p.filter((t) => t !== tag))} aria-label={`Hapus ${tag}`} className="rounded p-0.5 text-slate-400 hover:text-white">
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => add(draft)}
        aria-label="Tambah teknologi"
        placeholder={tags.length ? "" : "Next.js, Prisma, Docker… (Enter untuk menambah)"}
        className="min-w-[160px] flex-1 border-0 bg-transparent px-1 py-1 text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
    </div>
  );
}
