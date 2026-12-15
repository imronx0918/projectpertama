"use client";
import { withBase } from "@/lib/base-path";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export function DeleteButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="btn-ghost px-2 py-1.5 hover:text-danger"
      disabled={busy}
      aria-label={`Hapus ${label}`}
      onClick={async () => {
        if (!confirm(`Hapus perangkat "${label}"? Tindakan ini tidak dapat dibatalkan.`)) return;
        setBusy(true);
        await fetch(withBase(`/api/v1/perangkat/${id}`), { method: "DELETE" });
        router.refresh();
      }}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
