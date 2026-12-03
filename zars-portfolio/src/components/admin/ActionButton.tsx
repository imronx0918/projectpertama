"use client";

import { Loader2 } from "lucide-react";
import { useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import type { ActionState } from "@/lib/validators";

/** Tombol untuk Server Action sederhana (hapus/toggle) dengan konfirmasi opsional + toast. */
export function ActionButton({
  action,
  confirm,
  className = "admin-btn-secondary",
  title,
  children,
}: {
  action: () => Promise<ActionState>;
  confirm?: string;
  className?: string;
  title?: string;
  children: ReactNode;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={pending}
      className={className}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const res = await action();
          if (res.ok) toast.success(res.message);
          else toast.error(res.message ?? "Terjadi kesalahan.");
        });
      }}
    >
      {pending ? <Loader2 size={15} className="animate-spin" /> : children}
    </button>
  );
}
