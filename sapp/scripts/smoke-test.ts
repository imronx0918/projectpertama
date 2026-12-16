/* Uji asap pipeline lokal (mode template bila API key kosong): npm run smoke */
import "./load-env";
import { generatePerangkat } from "../src/lib/generator/pipeline";
import { getPerangkat } from "../src/lib/repo/perangkat";
import { buildDocx } from "../src/lib/export/docx-generator";
import { prisma } from "../src/lib/prisma";
import type { PerangkatInput } from "../src/lib/types";

const kasus: PerangkatInput[] = [
  {
    namaGuru: "Uji Coba, S.Pd.", nipGuru: "198001012005011001", jenisNomor: "NIP",
    jenjang: "SMP", kelas: 7, mapel: "Matematika", konsentrasi: "", semester: "Ganjil", tahunPelajaran: "2026/2027",
    judulBuku: "Buku Paket Kemendikbudristek",
    daftarIsi: "Bab 1: Bilangan Bulat / A. Mengenal Bilangan Bulat / B. Operasi Penjumlahan / C. Perkalian dan Pembagian\nBab 2: Bilangan Rasional\nA. Pecahan\nB. Desimal\nBab 3: Rasio\nA. Perbandingan Senilai\nB. Perbandingan Berbalik Nilai",
    opsi: {},
  },
  {
    namaGuru: "Uji Coba, S.Pd.", nipGuru: "", jenisNomor: "NIY",
    jenjang: "SMK", kelas: 10, mapel: "Dasar-Dasar Program Keahlian", konsentrasi: "TKJ", semester: "Genap", tahunPelajaran: "2026/2027",
    judulBuku: "", daftarIsi: "", opsi: {},
  },
  {
    namaGuru: "Uji Coba", nipGuru: "", jenisNomor: "-",
    jenjang: "SD", kelas: 2, mapel: "Bahasa Jawa", konsentrasi: "", semester: "Ganjil", tahunPelajaran: "2026/2027",
    judulBuku: "Modul Ajar Internal Sekolah", daftarIsi: "", opsi: { modelPembelajaran: "kooperatif", modeKktp: "interval" },
  },
];

async function main() {
  for (const input of kasus) {
    const t0 = Date.now();
    const id = await generatePerangkat(input, (e) => {
      if (e.type === "step" && e.status !== "running") console.log(`  [${e.status}] ${e.key}${e.message ? " — " + e.message : ""}`);
      if (e.type === "error") console.log("  ERROR", e.message);
    });
    const p = await getPerangkat(id);
    if (!p || p.status !== "selesai") throw new Error(`Gagal: ${p?.status} ${p?.pesanError}`);
    const r = p.rancangan!;
    const sumJp = r.bab.reduce((a, b) => a + b.jp, 0);
    if (sumJp !== r.totalJp) throw new Error(`JP tidak konsisten ${sumJp} != ${r.totalJp}`);
    const tpAtp = p.dokumen.atp!.atp.map((x) => x.tpKode).join();
    const tpModul = p.dokumen.modul!.units.flatMap((u) => u.pertemuan.map((x) => x.tpKode));
    if (!tpModul.every((k) => tpAtp.includes(k))) throw new Error("Kode TP modul tidak konsisten dengan ATP");
    for (const paper of ["A4", "F4"] as const) {
      const buf = await buildDocx(p, "paket", paper);
      if (buf.length < 5000) throw new Error("DOCX terlalu kecil");
    }
    console.log(`✔ ${input.jenjang} ${input.kelas} ${input.mapel}: ${r.bab.length} bab, ${r.bab.reduce((a, b) => a + b.tp.length, 0)} TP, ${r.totalJp} JP, ${p.dokumen.asesmen!.pg.length} PG — ${Date.now() - t0} ms (id ${id})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
