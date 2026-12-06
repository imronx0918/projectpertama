/**
 * Baca multipart dengan batas ukuran yang ditegakkan SAAT membaca: req.formData() biasa menampung seluruh body
 * ke memori dulu, jadi unggahan raksasa (atau banyak sekaligus) bisa menghabiskan RAM sebelum ukurannya dicek.
 * Hasil: FormData, "too_large", atau null (body kosong/rusak).
 */
export async function formDataLimited(req: Request, max: number): Promise<FormData | "too_large" | null> {
  if (Number(req.headers.get("content-length") ?? 0) > max) return "too_large";
  if (!req.body) return null;
  let total = 0;
  let over = false;
  const limited = req.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, ctl) {
        total += chunk.byteLength;
        if (total > max) {
          over = true;
          ctl.error(new Error("too_large"));
        } else ctl.enqueue(chunk);
      },
    }),
  );
  try {
    return await new Response(limited, { headers: { "content-type": req.headers.get("content-type") ?? "" } }).formData();
  } catch {
    return over ? "too_large" : null;
  }
}
