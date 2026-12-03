"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const MAX = 12;

/** Galeri banyak gambar → hidden input `name` berisi JSON array URL. */
export function GalleryInput({ name, defaultValue = [], folder }: { name: string; defaultValue?: string[]; folder: "projects" | "products" }) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function upload(files: FileList) {
    const room = MAX - urls.length;
    if (room <= 0) return toast.error(`Maksimal ${MAX} gambar.`);
    setBusy(true);
    const added: string[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}: maksimal 5 MB.`);
        continue;
      }
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && json.url) added.push(json.url);
      else toast.error(`${file.name}: ${json.error ?? "upload gagal"}`);
    }
    setUrls((u) => [...u, ...added]);
    setBusy(false);
    if (ref.current) ref.current.value = "";
    if (added.length) toast.success(`${added.length} gambar ter-upload. Jangan lupa simpan form.`);
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <ul className="grid grid-cols-3 gap-2">
        {urls.map((u, i) => (
          <li key={u} className="relative aspect-square overflow-hidden rounded-lg border border-slate-200">
            <img src={u} alt={`Galeri ${i + 1}`} className="h-full w-full object-cover" />
            <button type="button" aria-label="Hapus gambar" onClick={() => setUrls((x) => x.filter((v) => v !== u))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white">
              <X size={13} />
            </button>
          </li>
        ))}
        {urls.length < MAX && (
          <li>
            <button type="button" disabled={busy} onClick={() => ref.current?.click()} className="grid aspect-square w-full place-items-center rounded-lg border-2 border-dashed border-slate-300 text-slate-500 hover:border-red-400 hover:text-red-600">
              {busy ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />}
            </button>
          </li>
        )}
      </ul>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => e.target.files && void upload(e.target.files)} />
      <p className="mt-2 text-xs text-slate-500">Maks {MAX} gambar, masing-masing 5 MB.</p>
    </div>
  );
}
