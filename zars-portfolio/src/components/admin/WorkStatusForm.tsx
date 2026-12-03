"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setItemWorkStatus } from "@/app/admin/_actions/orders";

/** Ubah status jasa + catatan untuk pembeli (mis. link Google Drive hasil). */
export function WorkStatusForm({ itemId, status, note }: { itemId: string; status: string | null; note: string | null }) {
  const [text, setText] = useState(note ?? "");
  const [pending, start] = useTransition();
  const run = (s: "IN_PROGRESS" | "DONE") =>
    start(async () => {
      const r = await setItemWorkStatus(itemId, s, text);
      if (r.ok) toast.success(r.message);
      else toast.error(r.message);
    });
  return (
    <div className="mt-3 space-y-2">
      <label htmlFor={`note-${itemId}`} className="admin-label">
        Catatan untuk pembeli (tampil di halaman pesanannya)
      </label>
      <textarea id={`note-${itemId}`} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Mis. link hasil: https://drive.google.com/…" className="admin-input" />
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={pending} onClick={() => run("IN_PROGRESS")} className="admin-btn-secondary">
          {pending && <Loader2 size={14} className="animate-spin" />} Simpan · Sedang dikerjakan
        </button>
        <button type="button" disabled={pending || status === "DONE"} onClick={() => run("DONE")} className="admin-btn-primary">
          Tandai Selesai
        </button>
      </div>
    </div>
  );
}
