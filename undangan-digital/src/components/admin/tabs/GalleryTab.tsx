"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Images, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { SPRING } from "@/components/ui/motion";
import type { PhotoItem } from "@/lib/types";
import { apiFetch, uploadFile } from "../api";
import { Button, IconButton, Panel, TextInput } from "../fields";
import { useToast } from "../Toast";

export function GalleryTab({ photos, onChange }: { photos: PhotoItem[]; onChange: (p: PhotoItem[]) => void }) {
  const notify = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<{ name: string; done: boolean; error?: string }[]>([]);
  const [drag, setDrag] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [captions, setCaptions] = useState<Record<number, string>>({});

  // Simpan referensi terbaru agar upload berurutan tidak menimpa daftar lama.
  const latest = useRef(photos);
  latest.current = photos;

  const addPhoto = async (url: string, caption = "") => {
    const { item } = await apiFetch<{ item: PhotoItem }>("/api/admin/photos", { method: "POST", json: { url, caption } });
    latest.current = [...latest.current, item];
    onChange(latest.current);
  };

  const onFiles = async (files: FileList | File[] | null) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/") || f.type === "");
    if (!list.length) return;
    setUploading(list.map((f) => ({ name: f.name, done: false })));
    let ok = 0;
    for (let i = 0; i < list.length; i++) {
      try {
        const url = await uploadFile(list[i], "image");
        await addPhoto(url, list[i].name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 120));
        ok += 1;
        setUploading((u) => u.map((x, j) => (j === i ? { ...x, done: true } : x)));
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal";
        setUploading((u) => u.map((x, j) => (j === i ? { ...x, done: true, error: msg } : x)));
      }
    }
    notify(`${ok} dari ${list.length} foto berhasil di-upload`, ok === list.length ? "success" : "error");
    setTimeout(() => setUploading([]), 2500);
    if (inputRef.current) inputRef.current.value = "";
  };

  const addFromUrl = async () => {
    try {
      await addPhoto(urlInput.trim());
      setUrlInput("");
      notify("Foto ditambahkan dari URL");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menambah foto", "error");
    }
  };

  const saveCaption = async (photo: PhotoItem) => {
    const caption = captions[photo.id];
    if (caption === undefined || caption === photo.caption) return;
    try {
      const { item } = await apiFetch<{ item: PhotoItem }>(`/api/admin/photos/${photo.id}`, {
        method: "PUT",
        json: { url: photo.url, caption },
      });
      onChange(photos.map((p) => (p.id === item.id ? item : p)));
      notify("Caption tersimpan");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan caption", "error");
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    try {
      await apiFetch("/api/admin/photos", { method: "PATCH", json: { ids: next.map((p) => p.id) } });
    } catch (err) {
      onChange(photos);
      notify(err instanceof Error ? err.message : "Gagal mengubah urutan", "error");
    }
  };

  const remove = async (photo: PhotoItem) => {
    if (!window.confirm("Hapus foto ini dari galeri?")) return;
    try {
      await apiFetch(`/api/admin/photos/${photo.id}`, { method: "DELETE" });
      onChange(photos.filter((p) => p.id !== photo.id));
      notify("Foto dihapus");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus", "error");
    }
  };

  return (
    <div className="space-y-6">
      <Panel title="Upload Foto" description="JPG, PNG, WEBP, GIF, atau AVIF — maks. 8 MB per foto. Bisa pilih banyak sekaligus." icon={<UploadCloud className="h-5 w-5" />}>
        <motion.div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            onFiles(e.dataTransfer.files);
          }}
          animate={{ scale: drag ? 1.02 : 1 }}
          transition={SPRING}
          className={`flex flex-col items-center justify-center gap-3 rounded-[2rem] border-2 border-dashed px-6 py-10 text-center transition-colors ${
            drag ? "border-accent bg-accent/10" : "border-ink/20"
          }`}
        >
          <UploadCloud className="h-10 w-10 text-accent" />
          <p className="text-sm text-muted">Seret foto ke sini, atau</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            multiple
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
          <Button onClick={() => inputRef.current?.click()} loading={uploading.some((u) => !u.done)}>
            <Images className="h-4 w-4" /> Pilih Foto dari Perangkat
          </Button>
        </motion.div>

        <AnimatePresence>
          {uploading.length > 0 && (
            <motion.ul initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 space-y-1.5 overflow-hidden text-sm">
              {uploading.map((u, i) => (
                <li key={i} className="flex items-center gap-2">
                  {!u.done ? (
                    <Loader2 className="h-4 w-4 animate-spin text-accent" />
                  ) : (
                    <span className={u.error ? "text-rose-500" : "text-emerald-500"}>{u.error ? "✕" : "✓"}</span>
                  )}
                  <span className="truncate text-ink">{u.name}</span>
                  {u.error && <span className="text-xs text-rose-500">— {u.error}</span>}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <TextInput value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="…atau tempel URL foto (https://...)" />
          <Button variant="soft" onClick={addFromUrl} disabled={!/^https?:\/\//.test(urlInput.trim())} className="shrink-0">
            <Link2 className="h-4 w-4" /> Tambah dari URL
          </Button>
        </div>
      </Panel>

      <Panel title={`Galeri (${photos.length} foto)`} description="Atur caption & urutan tampil di grid masonry." icon={<Images className="h-5 w-5" />}>
        {photos.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-ink/20 px-4 py-10 text-center text-sm text-muted">Belum ada foto.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false}>
              {photos.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={SPRING}
                  className="overflow-hidden rounded-[1.8rem] border border-ink/10 bg-surface/40"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={p.caption} className="h-full w-full object-cover" loading="lazy" />
                    <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-bold text-white">#{i + 1}</span>
                  </div>
                  <div className="space-y-2 p-3">
                    <TextInput
                      value={captions[p.id] ?? p.caption}
                      onChange={(e) => setCaptions((c) => ({ ...c, [p.id]: e.target.value }))}
                      onBlur={() => saveCaption(p)}
                      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                      placeholder="Caption (tersimpan otomatis)"
                      maxLength={200}
                      className="!py-2 text-sm"
                    />
                    <div className="flex justify-end gap-1.5">
                      <IconButton label="Geser ke depan" onClick={() => move(i, -1)} disabled={i === 0}>
                        <ArrowUp className="h-4 w-4" />
                      </IconButton>
                      <IconButton label="Geser ke belakang" onClick={() => move(i, 1)} disabled={i === photos.length - 1}>
                        <ArrowDown className="h-4 w-4" />
                      </IconButton>
                      <IconButton label="Hapus foto" danger onClick={() => remove(p)}>
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </Panel>
    </div>
  );
}
