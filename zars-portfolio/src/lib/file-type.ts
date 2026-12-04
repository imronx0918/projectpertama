/** Deteksi tipe dari magic bytes, bukan dari nama/MIME yang dikirim klien. SVG sengaja tidak didukung (XSS). */
export function detectFileType(buf: Uint8Array): "jpg" | "png" | "webp" | "gif" | "pdf" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return "gif";
  const head = String.fromCharCode(...buf.slice(0, 5));
  if (head === "%PDF-") return "pdf";
  if (head.startsWith("RIFF") && String.fromCharCode(...buf.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

/** MP3: tag ID3v2 atau sinkronisasi frame MPEG (11 bit 1). Terpisah dari detectFileType agar brief tak ikut menerima audio. */
export function isMp3(buf: Uint8Array): boolean {
  if (buf.length < 4) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
  return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0 && (buf[1] & 0x18) !== 0x08 && (buf[1] & 0x06) !== 0;
}
