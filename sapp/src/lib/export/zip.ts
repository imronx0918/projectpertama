import JSZip from "jszip";
import type { PerangkatRecord, UkuranKertas } from "@/lib/types";
import { buildDocx, namaFile, URUTAN_EKSPOR } from "./docx-generator";

/** Paket lengkap: tiap dokumen sebagai .docx terpisah + satu file gabungan, dalam ZIP. */
export async function buildZip(p: PerangkatRecord, paper: UkuranKertas): Promise<{ buffer: Buffer; filename: string }> {
  const zip = new JSZip();
  for (const j of URUTAN_EKSPOR) {
    if (!p.dokumen[j]) continue;
    zip.file(namaFile(p, j, paper), await buildDocx(p, j, paper));
  }
  zip.file(namaFile(p, "paket", paper), await buildDocx(p, "paket", paper));
  const buffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  const mapel = p.input.mapel.replace(/[^A-Za-z0-9]+/g, "_");
  return { buffer, filename: `Perangkat_${mapel}_Kelas${p.input.kelas}_${p.input.semester}_${paper}.zip`.replace(/_+/g, "_") };
}
