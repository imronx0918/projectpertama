"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { useState } from "react";
import { DEFAULT_WA, shareLink, waLink, waMessage } from "@/invitations/share";

export function ShareTools({ base, slug, mempelai, tanggal }: { base: string; slug: string; mempelai: string; tanggal: string }) {
  const [guest, setGuest] = useState("");
  const [copied, setCopied] = useState(false);
  const link = shareLink(base, slug, guest);
  const text = waMessage(DEFAULT_WA, { nama: guest.trim() || "Bapak/Ibu/Saudara/i", mempelai, tanggal, link });
  return (
    <section className="admin-card space-y-3 p-5">
      <h2 className="font-semibold">Bagikan ke tamu</h2>
      <label className="block">
        <span className="admin-label">Nama tamu (tampil di sampul)</span>
        <input className="admin-input" value={guest} maxLength={80} placeholder="Mis. Bapak Joko & Keluarga" onChange={(e) => setGuest(e.target.value)} />
      </label>
      <p className="break-all rounded bg-slate-50 p-2 font-mono text-xs">{link}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="admin-btn-secondary" onClick={() => navigator.clipboard?.writeText(link).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}>
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Tersalin" : "Salin tautan"}
        </button>
        <a href={waLink(text)} target="_blank" rel="noopener noreferrer" className="admin-btn-primary">
          <MessageCircle size={14} /> Kirim via WhatsApp
        </a>
      </div>
    </section>
  );
}
