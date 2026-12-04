"use client";

import { Loader2, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { baseScale, clampOffset, sourceRect } from "@/lib/crop";

const VIEW = 280; // ukuran kotak di layar (px)
const OUT = 800; // ukuran hasil (px)
const MAX_ZOOM = 4;

/** Jendela potong persegi: zoom + geser, hasilnya JPG OUT×OUT. */
export function ImageCropper({ file, onCancel, onDone }: { file: File; onCancel: () => void; onDone: (out: File) => void }) {
  const [src, setSrc] = useState("");
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const drag = useRef<{ px: number; py: number } | null>(null);

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setSrc(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const scale = img ? baseScale(img.naturalWidth, img.naturalHeight, VIEW) * zoom : 1;
  const clamp = (x: number, y: number, s = scale) =>
    img ? { x: clampOffset(x, img.naturalWidth, s, VIEW), y: clampOffset(y, img.naturalHeight, s, VIEW) } : { x, y };

  function onLoad(el: HTMLImageElement) {
    const s = baseScale(el.naturalWidth, el.naturalHeight, VIEW);
    setImg(el);
    setZoom(1);
    setPos({ x: (VIEW - el.naturalWidth * s) / 2, y: (VIEW - el.naturalHeight * s) / 2 });
  }

  function changeZoom(z: number) {
    if (!img) return;
    const nz = Math.min(MAX_ZOOM, Math.max(1, z));
    const ns = baseScale(img.naturalWidth, img.naturalHeight, VIEW) * nz;
    // Pertahankan titik tengah kotak saat zoom.
    const cx = (VIEW / 2 - pos.x) / scale;
    const cy = (VIEW / 2 - pos.y) / scale;
    setZoom(nz);
    setPos(clamp(VIEW / 2 - cx * ns, VIEW / 2 - cy * ns, ns));
  }

  function onPointerDown(e: PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY };
  }
  function onPointerMove(e: PointerEvent) {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.px;
    const dy = e.clientY - drag.current.py;
    drag.current = { px: e.clientX, py: e.clientY };
    setPos((p) => clamp(p.x + dx, p.y + dy));
  }
  function onKey(e: KeyboardEvent) {
    const d = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
    if (!d) return;
    e.preventDefault();
    setPos((p) => clamp(p.x + d[0], p.y + d[1]));
  }

  function save() {
    if (!img) return;
    setSaving(true);
    const { sx, sy, size } = sourceRect(pos.x, pos.y, scale, VIEW);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = OUT;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // latar PNG transparan jadi putih, bukan hitam
    ctx.fillRect(0, 0, OUT, OUT);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, size, size, 0, 0, OUT, OUT);
    canvas.toBlob(
      (blob) => {
        setSaving(false);
        if (blob) onDone(new File([blob], "foto.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Potong foto" className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
        <p className="font-semibold text-slate-800">Atur foto</p>
        <p className="mt-1 text-xs text-slate-500">Geser foto (seret atau tombol panah) dan atur zoom sampai pas di kotak.</p>

        <div
          tabIndex={0}
          aria-label="Area potong, geser dengan tombol panah"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={onKey}
          className="relative mx-auto mt-4 cursor-grab touch-none overflow-hidden rounded-xl bg-slate-100 outline-none ring-red-500 focus-visible:ring-2 active:cursor-grabbing"
          style={{ width: VIEW, height: VIEW }}
        >
          {src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              draggable={false}
              onLoad={(e) => onLoad(e.currentTarget)}
              className="pointer-events-none absolute left-0 top-0 max-w-none select-none"
              style={img ? { width: img.naturalWidth * scale, height: img.naturalHeight * scale, transform: `translate(${pos.x}px, ${pos.y}px)` } : { opacity: 0 }}
            />
          )}
          {!img && <Loader2 className="absolute inset-0 m-auto animate-spin text-slate-400" />}
        </div>

        <label className="mt-4 flex items-center gap-2 text-slate-500">
          <ZoomOut size={16} aria-hidden />
          <span className="sr-only">Zoom</span>
          <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={zoom} onChange={(e) => changeZoom(Number(e.target.value))} className="w-full accent-red-600" disabled={!img} />
          <ZoomIn size={16} aria-hidden />
        </label>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="admin-btn-secondary px-3 py-1.5 text-sm">
            Batal
          </button>
          <button type="button" onClick={save} disabled={!img || saving} className="admin-btn-primary px-3 py-1.5 text-sm">
            {saving && <Loader2 size={14} className="animate-spin" />} Pakai foto ini
          </button>
        </div>
      </div>
    </div>
  );
}
