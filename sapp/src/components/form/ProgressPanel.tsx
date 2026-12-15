"use client";
import { AlertTriangle, Check, Circle, Loader2, X } from "lucide-react";
import { cn } from "@/lib/cn";

export type StepState = { key: string; label: string; status: "pending" | "running" | "done" | "fallback" | "error"; message?: string };

const DOK_KEYS = new Set(["atp", "prota", "promes", "modul", "kktp", "asesmen"]);

export function ProgressPanel({ steps, engine, error }: { steps: StepState[]; engine: string; error?: string | null }) {
  const done = steps.filter((s) => s.status === "done" || s.status === "fallback").length;
  const pct = steps.length ? Math.round((done / steps.length) * 100) : 0;
  return (
    <div className="card animate-fade-up overflow-hidden" role="status" aria-live="polite">
      <div className="border-b border-line px-5 py-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">Menyusun perangkat pembelajaran…</h2>
          <span className="tabular-nums text-sm font-semibold text-accent">{pct}%</span>
        </div>
        <p className="hint mt-1">
          Mesin: {engine === "template" ? "generator template lokal (tanpa API key)" : engine} · kode TP, bab, dan JP diselaraskan di seluruh dokumen.
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded bg-sunken">
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <ol className="divide-y divide-line">
        {steps.map((s) => (
          <li key={s.key} className={cn("flex gap-3 px-5 py-2.5", s.status === "running" && "bg-accent-soft/40")}>
            <span className="mt-0.5 shrink-0">
              {s.status === "done" && <Check className="h-4 w-4 text-ok" />}
              {s.status === "running" && <Loader2 className="h-4 w-4 animate-spin text-accent" />}
              {s.status === "fallback" && <AlertTriangle className="h-4 w-4 text-warn" />}
              {s.status === "error" && <X className="h-4 w-4 text-danger" />}
              {s.status === "pending" && <Circle className="h-4 w-4 text-line" />}
            </span>
            <div className="min-w-0">
              <p className={cn("text-sm", s.status === "pending" ? "text-muted" : "font-semibold")}>
                {s.label}
                {DOK_KEYS.has(s.key) && <span className="ml-2 rounded bg-sunken px-1.5 py-0.5 text-2xs font-semibold text-muted">dokumen</span>}
              </p>
              {s.message && <p className="hint truncate">{s.message}</p>}
            </div>
          </li>
        ))}
      </ol>
      {error && <p className="border-t border-line bg-danger/5 px-5 py-3 text-sm text-danger">{error}</p>}
    </div>
  );
}
