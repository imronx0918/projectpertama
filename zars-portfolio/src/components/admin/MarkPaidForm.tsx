"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { markPaidManual } from "@/app/admin/_actions/orders";

/** Konfirmasi transfer manual: pesanan PENDING → Lunas (tidak bisa dibatalkan). */
export function MarkPaidForm({ orderId, total }: { orderId: string; total: string }) {
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  return (
    <section className="admin-card space-y-2 p-5 text-sm">
      <p className="font-medium">Konfirmasi pembayaran</p>
      <p className="text-xs text-slate-500">Cek mutasi rekening: dana {total} sudah masuk? Setelah ditandai lunas, pembeli bisa mengunduh / mengirim brief.</p>
      <label htmlFor="paid-note" className="admin-label">
        Catatan (opsional)
      </label>
      <input id="paid-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Mis. BCA, 4 Des 21.10, a.n. Budi" className="admin-input" />
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`Tandai pesanan ini LUNAS (${total})? Tindakan ini tidak bisa dibatalkan.`)) return;
          start(async () => {
            const r = await markPaidManual(orderId, note);
            if (r.ok) toast.success(r.message);
            else toast.error(r.message);
          });
        }}
        className="admin-btn-primary w-full"
      >
        {pending && <Loader2 size={14} className="animate-spin" />} Tandai lunas
      </button>
    </section>
  );
}
