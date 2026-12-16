/**
 * Pindahkan data milik pengguna antar-database (mis. SQLite lokal → MySQL/MariaDB server).
 * Data referensi (mapel, CP, konsentrasi, katalog) TIDAK ikut: isi ulang dengan `npm run db:seed`.
 *
 *   npx tsx scripts/data-transfer.ts export sapp-data.json   # dari DB pada DATABASE_URL saat ini
 *   npx tsx scripts/data-transfer.ts import sapp-data.json   # ke DB pada DATABASE_URL saat ini (upsert, aman diulang)
 */
import "./load-env";
import { readFileSync, writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const [mode, file = "sapp-data.json"] = process.argv.slice(2);

// Urutan penting: induk sebelum anak (FK teacherId & perangkatId).
const TABEL = ["schoolConfig", "teacherProfile", "referensiDaftarIsi", "perangkat", "perangkatDokumen"] as const;
type Tabel = (typeof TABEL)[number];
type Row = Record<string, unknown> & { id: string };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const model = (t: Tabel) => (prisma as any)[t] as {
  findMany(a?: object): Promise<Row[]>;
  upsert(a: object): Promise<unknown>;
};

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const hidupkanTanggal = (r: Row): Row =>
  Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "string" && /At$/.test(k) && ISO.test(v) ? new Date(v) : v])) as Row;

async function main() {
  if (mode === "export") {
    const out: Record<string, Row[]> = {};
    for (const t of TABEL) out[t] = await model(t).findMany();
    writeFileSync(file, JSON.stringify({ format: "sapp.data.v1", exportedAt: new Date().toISOString(), tabel: out }, null, 1));
    console.log(`✔ Ekspor ke ${file}:`, TABEL.map((t) => `${t}=${out[t].length}`).join(", "));
  } else if (mode === "import") {
    const data = JSON.parse(readFileSync(file, "utf8")) as { format: string; tabel: Record<Tabel, Row[]> };
    if (data.format !== "sapp.data.v1") throw new Error("Format file tidak dikenal");
    for (const t of TABEL) {
      const rows = (data.tabel[t] ?? []).map(hidupkanTanggal);
      for (const r of rows) {
        const { id, ...rest } = r;
        await model(t).upsert({ where: { id }, create: r, update: rest });
      }
      console.log(`✔ ${t}: ${rows.length} baris`);
    }
  } else {
    console.log("Pemakaian: tsx scripts/data-transfer.ts <export|import> [file.json]");
    process.exitCode = 1;
  }
}

main()
  .catch((e) => {
    console.error("✘", e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
