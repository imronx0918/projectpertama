/** Hitungan potong foto persegi (kotak `view` px). Posisi x/y = sudut kiri-atas gambar relatif kotak (≤ 0). */

/** Skala awal agar sisi terpendek gambar tepat memenuhi kotak. */
export const baseScale = (w: number, h: number, view: number) => view / Math.min(w, h);

/** Batasi geseran supaya gambar selalu menutup kotak. */
export const clampOffset = (offset: number, size: number, scale: number, view: number) =>
  Math.min(0, Math.max(view - size * scale, offset));

/** Area gambar asli (piksel) yang terlihat di kotak. */
export const sourceRect = (x: number, y: number, scale: number, view: number) => ({
  sx: (0 - x) / scale, // 0 - x: hindari -0
  sy: (0 - y) / scale,
  size: view / scale,
});
