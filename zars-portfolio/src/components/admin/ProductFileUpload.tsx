"use client";

import { FileUp, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const MAX = 95 * 1024 * 1024;

/** Unggah berkas produk digital ke storage privat; hasil disimpan di hidden input filePath & fileName. */
export function ProductFileUpload({ defaultPath, defaultName, error }: { defaultPath?: string | null; defaultName?: string | null; error?: string[] }) {
  const [file, setFile] = useState({ path: defaultPath ?? "", name: defaultName ?? "" });
  const [progress, setProgress] = useState<number | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  function upload(f: File) {
    if (f.size > MAX) return void toast.error("Maksimal 95 MB. Untuk berkas lebih besar, taruh link Google Drive di deskripsi.");
    // XHR (bukan fetch) agar ada progres unggah.
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/product-file");
    xhr.setRequestHeader("X-File-Name", encodeURIComponent(f.name));
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      const json = (() => {
        try {
          return JSON.parse(xhr.responseText) as { filePath?: string; fileName?: string; error?: string };
        } catch {
          return {};
        }
      })();
      if (xhr.status === 201 && json.filePath) {
        setFile({ path: json.filePath, name: json.fileName ?? f.name });
        toast.success("Berkas terunggah. Jangan lupa simpan form.");
      } else toast.error(json.error ?? `Unggah gagal (${xhr.status})`);
      if (ref.current) ref.current.value = "";
    };
    xhr.onerror = () => (setProgress(null), toast.error("Koneksi terputus saat mengunggah."));
    setProgress(0);
    xhr.send(f);
  }

  return (
    <div>
      <input type="hidden" name="filePath" value={file.path} />
      <input type="hidden" name="fileName" value={file.name} />
      {file.path ? (
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <FileUp size={16} className="shrink-0 text-slate-500" />
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <button type="button" aria-label="Lepas berkas" onClick={() => setFile({ path: "", name: "" })} className="text-slate-400 hover:text-red-600">
            <X size={16} />
          </button>
        </div>
      ) : null}
      <button type="button" disabled={progress !== null} onClick={() => ref.current?.click()} className="admin-btn-secondary mt-2 w-full">
        {progress !== null ? <Loader2 size={16} className="animate-spin" /> : <FileUp size={16} />}
        {progress !== null ? `Mengunggah… ${progress}%` : file.path ? "Ganti berkas" : "Unggah berkas produk"}
      </button>
      <input ref={ref} type="file" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      {error?.length ? <p className="mt-1 text-xs text-red-600">{error[0]}</p> : <p className="mt-1 text-xs text-slate-500">ZIP/PDF/PSD dll, maks 95 MB. Disimpan privat — hanya pembeli lunas yang bisa mengunduh.</p>}
    </div>
  );
}
