"use client";

import { Crop, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ImageCropper } from "./ImageCropper";

/** Upload gambar ke /api/upload; URL hasil disimpan di hidden input `name`. `crop`: potong persegi dulu sebelum upload. */
export function ImageUpload({
  name,
  defaultValue,
  folder,
  aspect = "aspect-video",
  label = "Klik atau seret gambar ke sini",
  crop = false,
}: {
  name: string;
  defaultValue?: string | null;
  folder: "projects" | "profile" | "products";
  aspect?: string;
  label?: string;
  crop?: boolean;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [pending, setPending] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    if (file.size > 5 * 1024 * 1024) return toast.error("Ukuran file maksimal 5 MB.");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error ?? `Upload gagal (${res.status})`);
      setUrl(json.url);
      toast.success("Gambar ter-upload. Jangan lupa simpan form.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  /** File dari pengguna: lewat jendela potong dulu bila `crop`. */
  function pick(file: File) {
    if (!crop) return void upload(file);
    if (!file.type.startsWith("image/")) return toast.error("Pilih file gambar.");
    if (file.size > 20 * 1024 * 1024) return toast.error("Ukuran file maksimal 20 MB.");
    setPending(file);
  }

  /** Atur ulang potongan foto yang sudah ter-upload. */
  async function recrop() {
    try {
      const blob = await (await fetch(url)).blob();
      setPending(new File([blob], "foto", { type: blob.type }));
    } catch {
      toast.error("Foto lama tidak bisa dibuka.");
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files?.[0];
    if (file) pick(file);
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={cn(
          "relative overflow-hidden rounded-xl border-2 border-dashed bg-slate-50 transition",
          aspect,
          drag ? "border-red-500 bg-red-50" : "border-slate-300",
        )}
      >
        {url ? (
          <img src={url} alt="Preview" className="h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-500 hover:text-slate-700"
          >
            <ImagePlus size={26} strokeWidth={1.5} />
            <span className="px-4 text-center text-sm">{label}</span>
            <span className="text-xs text-slate-400">JPG, PNG, WEBP, GIF · maks 5 MB</span>
          </button>
        )}
        {uploading && (
          <div className="absolute inset-0 grid place-items-center bg-white/80">
            <Loader2 className="animate-spin text-red-600" />
          </div>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="admin-btn-secondary px-3 py-1.5 text-xs">
          <ImagePlus size={14} /> {url ? "Ganti" : "Pilih file"}
        </button>
        {url && crop && (
          <button type="button" onClick={recrop} disabled={uploading} className="admin-btn-secondary px-3 py-1.5 text-xs">
            <Crop size={14} /> Atur posisi
          </button>
        )}
        {url && (
          <button type="button" onClick={() => setUrl("")} className="admin-btn-danger px-3 py-1.5 text-xs">
            <Trash2 size={14} /> Hapus
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) pick(file);
          if (inputRef.current) inputRef.current.value = "";
        }}
      />
      {pending && (
        <ImageCropper
          file={pending}
          onCancel={() => setPending(null)}
          onDone={(out) => {
            setPending(null);
            void upload(out);
          }}
        />
      )}
    </div>
  );
}
