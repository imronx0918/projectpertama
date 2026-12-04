"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { extendInvitation, openInvitationEditor, setInvitationDisabled, setInvitationTemplate } from "@/app/admin/_actions/invitations";
import { TEMPLATE_KEYS, TEMPLATE_NAMES } from "@/invitations/template-keys";
import type { ActionState } from "@/lib/validators";

export function InvitationRowActions({ id, disabled, paid, templateKey }: { id: string; disabled: boolean; paid: boolean; templateKey: string }) {
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionState>) =>
    start(async () => {
      const r = await fn();
      if (r.ok) toast.success(r.message);
      else toast.error(r.message);
    });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        className="admin-btn-secondary"
        onClick={() => confirm("Buka editor untuk menginput data? Tautan edit milik pembeli tidak berlaku lagi (pembeli bisa minta tautan baru dari halaman pesanannya).") && start(() => openInvitationEditor(id))}
      >
        Isi data
      </button>
      <button type="button" disabled={pending} className="admin-btn-secondary" onClick={() => run(() => setInvitationDisabled(id, !disabled))}>
        {disabled ? "Aktifkan" : "Nonaktifkan"}
      </button>
      {paid && (
        <select aria-label="Perpanjang masa aktif" disabled={pending} className="admin-input w-auto py-1.5" value="" onChange={(e) => e.target.value && run(() => extendInvitation(id, Number(e.target.value)))}>
          <option value="">Perpanjang…</option>
          <option value="1">+1 bulan</option>
          <option value="3">+3 bulan</option>
          <option value="6">+6 bulan</option>
          <option value="12">+1 tahun</option>
          <option value="0">Selamanya</option>
        </select>
      )}
      <select aria-label="Template" disabled={pending} className="admin-input w-auto py-1.5" value={templateKey} onChange={(e) => run(() => setInvitationTemplate(id, e.target.value))}>
        {TEMPLATE_KEYS.map((k) => (
          <option key={k} value={k}>
            {TEMPLATE_NAMES[k]}
          </option>
        ))}
      </select>
    </div>
  );
}
