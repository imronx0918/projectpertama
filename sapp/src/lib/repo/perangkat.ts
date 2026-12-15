/** Repository Perangkat: serialisasi JSON ↔ kolom teks (kompatibel SQLite & MySQL). */
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { JENIS_DOKUMEN, type DokumenSet, type Fase, type JenisDokumen, type PerangkatInput, type PerangkatRecord, type Rancangan } from "@/lib/types";
import type { KontenBab } from "@/lib/generator/schema";

const KONTEN = "_konten";

function parse<T>(s: string | null | undefined, d: T): T {
  if (!s) return d;
  try {
    return JSON.parse(s) as T;
  } catch {
    return d;
  }
}

type Row = Prisma.PerangkatGetPayload<{ include: { dokumen: true } }>;

function toRecord(p: Row): PerangkatRecord {
  const dokumen: Partial<DokumenSet> = {};
  const versi: Partial<Record<JenisDokumen, number>> = {};
  for (const d of p.dokumen) {
    if (!(JENIS_DOKUMEN as readonly string[]).includes(d.jenis)) continue;
    (dokumen as Record<string, unknown>)[d.jenis] = parse(d.konten, null);
    versi[d.jenis as JenisDokumen] = d.versi;
  }
  return {
    id: p.id,
    input: {
      namaGuru: p.namaGuru,
      nipGuru: p.nipGuru,
      jenisNomor: (parse<{ jenisNomor?: PerangkatInput["jenisNomor"] }>(p.opsi, {}).jenisNomor ?? "NIP"),
      jenjang: p.jenjang as PerangkatInput["jenjang"],
      kelas: p.kelas,
      mapel: p.mapel,
      konsentrasi: p.konsentrasi,
      semester: p.semester as PerangkatInput["semester"],
      tahunPelajaran: p.tahunPelajaran,
      judulBuku: p.judulBuku,
      daftarIsi: p.daftarIsi,
      opsi: parse(p.opsi, {}),
    },
    fase: p.fase as Fase,
    status: p.status,
    engine: p.engine,
    pesanError: p.pesanError,
    rancangan: parse<Rancangan | null>(p.rancangan, null),
    dokumen,
    versi,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export async function createPerangkat(input: PerangkatInput, fase: Fase, teacherId: string | null, engine: string, sekolahRef?: string) {
  const row = await prisma.perangkat.create({
    data: {
      teacherId: teacherId || null,
      ...(sekolahRef ? { sekolahRef } : {}),
      namaGuru: input.namaGuru,
      nipGuru: input.nipGuru,
      jenjang: input.jenjang,
      kelas: input.kelas,
      fase,
      mapel: input.mapel,
      konsentrasi: input.konsentrasi,
      semester: input.semester,
      tahunPelajaran: input.tahunPelajaran,
      judulBuku: input.judulBuku,
      daftarIsi: input.daftarIsi,
      opsi: JSON.stringify({ ...input.opsi, jenisNomor: input.jenisNomor }),
      status: "generating",
      engine: engine.slice(0, 191),
      rancangan: null,
      pesanError: null,
    },
  });
  return row.id;
}

export async function getPerangkat(id: string): Promise<PerangkatRecord | null> {
  const p = await prisma.perangkat.findUnique({ where: { id }, include: { dokumen: true } });
  return p ? toRecord(p) : null;
}

export async function listPerangkat(filter: { teacherId?: string; sekolahRef?: string; q?: string; take?: number; skip?: number } = {}) {
  const where: Prisma.PerangkatWhereInput = {
    ...(filter.teacherId ? { teacherId: filter.teacherId } : {}),
    ...(filter.sekolahRef ? { sekolahRef: filter.sekolahRef } : {}),
    ...(filter.q ? { OR: [{ mapel: { contains: filter.q } }, { judulBuku: { contains: filter.q } }, { namaGuru: { contains: filter.q } }] } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.perangkat.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: Math.min(filter.take ?? 50, 200),
      skip: filter.skip ?? 0,
      select: {
        id: true, namaGuru: true, jenjang: true, kelas: true, fase: true, mapel: true, konsentrasi: true,
        semester: true, tahunPelajaran: true, judulBuku: true, status: true, engine: true, createdAt: true, updatedAt: true,
      },
    }),
    prisma.perangkat.count({ where }),
  ]);
  return { items, total };
}

export async function updateStatus(id: string, status: string, pesanError?: string | null, engine?: string) {
  await prisma.perangkat.update({
    where: { id },
    data: { status, ...(pesanError !== undefined ? { pesanError: pesanError?.slice(0, 4000) ?? null } : {}), ...(engine ? { engine: engine.slice(0, 191) } : {}) },
  });
}

export async function saveRancangan(id: string, r: Rancangan) {
  await prisma.perangkat.update({ where: { id }, data: { rancangan: JSON.stringify(r) } });
}

export async function saveDokumen(id: string, jenis: JenisDokumen | typeof KONTEN, konten: unknown) {
  const s = JSON.stringify(konten);
  await prisma.perangkatDokumen.upsert({
    where: { perangkatId_jenis: { perangkatId: id, jenis } },
    update: { konten: s, versi: { increment: 1 } },
    create: { perangkatId: id, jenis, konten: s },
  });
  await prisma.perangkat.update({ where: { id }, data: { updatedAt: new Date() } });
}

export async function saveKonten(id: string, konten: KontenBab[]) {
  return saveDokumen(id, KONTEN, konten);
}

export async function getKonten(id: string): Promise<KontenBab[] | null> {
  const d = await prisma.perangkatDokumen.findUnique({ where: { perangkatId_jenis: { perangkatId: id, jenis: KONTEN } } });
  return d ? parse<KontenBab[] | null>(d.konten, null) : null;
}

export async function updateMeta(id: string, data: Partial<Pick<PerangkatInput, "judulBuku" | "namaGuru" | "nipGuru">> & { status?: string }) {
  await prisma.perangkat.update({ where: { id }, data });
}

export async function deletePerangkat(id: string) {
  await prisma.perangkat.delete({ where: { id } });
}
