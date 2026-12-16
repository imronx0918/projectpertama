/* Seeder data referensi SAPP: mapel, konsentrasi SMK, ringkasan CP, katalog daftar isi, profil default. */
import "../scripts/load-env";
import { PrismaClient } from "@prisma/client";
import { MAPEL_SEED } from "../src/lib/kurikulum/data/mapel";
import { KONSENTRASI_SEED } from "../src/lib/kurikulum/data/konsentrasi";
import { CP_SEED } from "../src/lib/kurikulum/data/cp";
import { buildKatalog } from "../src/lib/kurikulum/data/katalog";
import { normalisasiMapel } from "../src/lib/kurikulum/fase";

const prisma = new PrismaClient();

async function main() {
  await prisma.$transaction([
    prisma.refMapel.deleteMany(),
    prisma.refKonsentrasi.deleteMany(),
    prisma.refCapaian.deleteMany(),
    prisma.katalogDaftarIsi.deleteMany(),
  ]);

  await prisma.refMapel.createMany({
    data: MAPEL_SEED.map((m, i) => ({ ...m, mapelKey: normalisasiMapel(m.nama), urutan: i })),
  });

  await prisma.refKonsentrasi.createMany({
    data: KONSENTRASI_SEED.map((k, i) => ({
      kode: k.kode, nama: k.nama, programKeahlian: k.programKeahlian, bidang: k.bidang, urutan: i,
    })),
  });

  const cpRows = CP_SEED.flatMap((cp) => [
    { fase: cp.fase, mapel: cp.mapel, mapelKey: cp.mapelKey, elemen: "__UMUM__", deskripsi: cp.capaianUmum, urutan: 0 },
    ...cp.elemen.map((e, i) => ({ fase: cp.fase, mapel: cp.mapel, mapelKey: cp.mapelKey, elemen: e.nama, deskripsi: e.deskripsi, urutan: i + 1 })),
  ]);
  await prisma.refCapaian.createMany({ data: cpRows });

  const katalog = buildKatalog();
  await prisma.katalogDaftarIsi.createMany({ data: katalog });

  await prisma.schoolConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      namaSekolah: "SMK Contoh Nusantara",
      npsn: "20000000",
      jenjangUtama: "SMK",
      alamat: "Jl. Pendidikan No. 1",
      kota: "Kota Contoh",
      telepon: "(021) 000000",
      email: "info@sekolah.sch.id",
      instansiInduk1: "PEMERINTAH PROVINSI CONTOH",
      instansiInduk2: "DINAS PENDIDIKAN",
      kepalaSekolah: "Nama Kepala Sekolah, S.Pd., M.Pd.",
      nipKepala: "",
      kertasDefault: "A4",
    },
  });

  console.log(
    `✔ Seeder selesai: ${MAPEL_SEED.length} mapel, ${KONSENTRASI_SEED.length} konsentrasi, ${cpRows.length} baris CP, ${katalog.length} katalog daftar isi.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
