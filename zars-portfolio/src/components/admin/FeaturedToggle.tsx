"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { toggleProjectFeatured } from "@/app/admin/_actions/projects";
import { cn } from "@/lib/utils";
import type { ActionState } from "@/lib/validators";

export function FeaturedToggle({
  id,
  featured,
  action = toggleProjectFeatured,
  label = "Toggle featured",
}: {
  id: string;
  featured: boolean;
  action?: (id: string, value: boolean) => Promise<ActionState>;
  label?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(featured);
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimistic}
      aria-label={label}
      disabled={pending}
      onClick={() =>
        start(async () => {
          setOptimistic(!optimistic);
          const res = await action(id, !optimistic);
          if (res.ok) toast.success(res.message);
          else toast.error(res.message ?? "Gagal mengubah status.");
        })
      }
      className={cn("relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition", optimistic ? "bg-orange-500" : "bg-slate-300")}
    >
      <span className={cn("inline-block h-4 w-4 rounded-full bg-white shadow transition", optimistic ? "translate-x-[18px]" : "translate-x-0.5")} />
    </button>
  );
}
