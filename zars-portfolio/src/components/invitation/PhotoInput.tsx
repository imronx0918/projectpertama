"use client";

import { ImagePlus, Loader2, Music, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

export type UploadCtx = { id: string; token: string };

/** Perkecil foto di peramban: sisi terpanjang 1600 px, JPG 0.82 (hemat disk & kuota). */
async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Gagal memproses foto"))), "image/jpeg", 0.82));
}

export async function uploadMedia(ctx: UploadCtx, file: File, kind: "photo" | "music"): Promise<string> {
  const fd = new FormData();
  fd.set("id", ctx.id);
  fd.set("token", ctx.token);
  fd.set("kind", kind);
  fd.set("file", kind === "photo" ? new File([await compress(file)], "foto.jpg", { type: "image/jpeg" }) : file);
  const r = await fetch("/api/invitation/upload", { method: "POST", body: fd });
  const j = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!r.ok || !j.url) throw new Error(j.error ?? "Unggah gagal");
  return j.url;
}

export function PhotoInput({ ctx, label, value, onChange, kind = "photo" }: { ctx: UploadCtx; label: string; value: string; onChange: (url: string) => void; kind?: "photo" | "music" }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <p className="admin-label">{label}</p>
      <div className="flex items-center gap-3">
        {value && kind === "photo" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <div className="grid h-16 w-16 place-items-center rounded-lg bg-slate-100 text-slate-400">{kind === "music" ? <Music size={20} /> : <ImagePlus size={20} />}</div>
        )}
        <button type="button" className="admin-btn-secondary" disabled={busy} onClick={() => input.current?.click()}>
          {busy && <Loader2 size={14} className="animate-spin" />} {value ? "Ganti" : "Unggah"}
        </button>
        {value && (
          <button type="button" className="admin-btn-secondary" aria-label={`Hapus ${label}`} onClick={() => onChange("")}>
            <Trash2 size={14} />
          </button>
        )}
      </div>
      {kind === "music" && value && <audio src={value} controls className="mt-2 w-full" preload="none" />}
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      <input
        ref={input}
        type="file"
        hidden
        accept={kind === "music" ? "audio/mpeg,.mp3" : "image/jpeg,image/png,image/webp"}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          setErr("");
          try {
            onChange(await uploadMedia(ctx, f, kind));
          } catch (x) {
            setErr((x as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
