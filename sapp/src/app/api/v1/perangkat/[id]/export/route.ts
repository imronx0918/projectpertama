import { getPerangkat } from "@/lib/repo/perangkat";
import { buildDocx, namaFile, type JenisEkspor } from "@/lib/export/docx-generator";
import { buildZip } from "@/lib/export/zip";
import { JENIS_DOKUMEN, type UkuranKertas } from "@/lib/types";
import { fail, handler, type IdParams } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** GET /api/v1/perangkat/:id/export?jenis=atp|prota|promes|modul|kktp|lampiran|asesmen|paket|zip&kertas=A4|F4 */
export const GET = handler(async (req, { params }: IdParams) => {
  const { id } = await params;
  const url = new URL(req.url);
  const jenis = url.searchParams.get("jenis") ?? "paket";
  const kertas = (url.searchParams.get("kertas") === "F4" ? "F4" : "A4") as UkuranKertas;
  const p = await getPerangkat(id);
  if (!p) return fail("Perangkat tidak ditemukan", 404);
  if (p.status !== "selesai") return fail("Perangkat belum selesai dibuat", 409);

  if (jenis === "zip") {
    const { buffer, filename } = await buildZip(p, kertas);
    return new Response(new Uint8Array(buffer), {
      headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="${filename}"` },
    });
  }
  if (jenis !== "paket" && !(JENIS_DOKUMEN as readonly string[]).includes(jenis)) return fail("Jenis dokumen tidak dikenal");
  const buf = await buildDocx(p, jenis as JenisEkspor, kertas);
  return new Response(new Uint8Array(buf), {
    headers: { "content-type": DOCX, "content-disposition": `attachment; filename="${namaFile(p, jenis as JenisEkspor, kertas)}"` },
  });
});
