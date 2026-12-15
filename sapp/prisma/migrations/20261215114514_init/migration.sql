-- CreateTable
CREATE TABLE "sapp_school_config" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "namaSekolah" TEXT NOT NULL DEFAULT '',
    "npsn" TEXT NOT NULL DEFAULT '',
    "jenjangUtama" TEXT NOT NULL DEFAULT '',
    "alamat" TEXT NOT NULL DEFAULT '',
    "kota" TEXT NOT NULL DEFAULT '',
    "telepon" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "website" TEXT NOT NULL DEFAULT '',
    "instansiInduk1" TEXT NOT NULL DEFAULT '',
    "instansiInduk2" TEXT NOT NULL DEFAULT '',
    "logoDataUrl" TEXT,
    "logoKananUrl" TEXT,
    "kepalaSekolah" TEXT NOT NULL DEFAULT '',
    "nipKepala" TEXT NOT NULL DEFAULT '',
    "kertasDefault" TEXT NOT NULL DEFAULT 'A4',
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "sapp_teacher_profile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "externalId" TEXT,
    "nama" TEXT NOT NULL,
    "nip" TEXT NOT NULL DEFAULT '',
    "jenisNomor" TEXT NOT NULL DEFAULT 'NIP',
    "email" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "sapp_ref_mapel" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "jenjang" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kelompok" TEXT NOT NULL,
    "kelasMin" INTEGER NOT NULL,
    "kelasMax" INTEGER NOT NULL,
    "jpPerMinggu" INTEGER NOT NULL,
    "mapelKey" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "sapp_ref_konsentrasi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "programKeahlian" TEXT NOT NULL,
    "bidang" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "sapp_ref_capaian" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fase" TEXT NOT NULL,
    "mapel" TEXT NOT NULL,
    "mapelKey" TEXT NOT NULL,
    "elemen" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "sapp_katalog_daftar_isi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "jenjang" TEXT NOT NULL,
    "kelas" INTEGER NOT NULL,
    "mapelKey" TEXT NOT NULL,
    "semester" TEXT NOT NULL,
    "judulBuku" TEXT NOT NULL,
    "daftarIsi" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "sapp_referensi_daftar_isi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kunci" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "jenjang" TEXT NOT NULL,
    "kelas" INTEGER NOT NULL,
    "mapel" TEXT NOT NULL,
    "semester" TEXT NOT NULL,
    "judulBuku" TEXT NOT NULL DEFAULT '',
    "daftarIsi" TEXT NOT NULL,
    "dipakai" INTEGER NOT NULL DEFAULT 1,
    "dibuatOleh" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "sapp_perangkat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "teacherId" TEXT,
    "sekolahRef" TEXT NOT NULL DEFAULT 'default',
    "namaGuru" TEXT NOT NULL,
    "nipGuru" TEXT NOT NULL DEFAULT '',
    "jenjang" TEXT NOT NULL,
    "kelas" INTEGER NOT NULL,
    "fase" TEXT NOT NULL,
    "mapel" TEXT NOT NULL,
    "konsentrasi" TEXT NOT NULL DEFAULT '',
    "semester" TEXT NOT NULL,
    "tahunPelajaran" TEXT NOT NULL,
    "judulBuku" TEXT NOT NULL DEFAULT '',
    "daftarIsi" TEXT NOT NULL,
    "opsi" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "engine" TEXT NOT NULL DEFAULT 'template',
    "pesanError" TEXT,
    "rancangan" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "sapp_perangkat_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "sapp_teacher_profile" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sapp_perangkat_dokumen" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "perangkatId" TEXT NOT NULL,
    "jenis" TEXT NOT NULL,
    "konten" TEXT NOT NULL,
    "versi" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "sapp_perangkat_dokumen_perangkatId_fkey" FOREIGN KEY ("perangkatId") REFERENCES "sapp_perangkat" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "sapp_teacher_profile_externalId_key" ON "sapp_teacher_profile"("externalId");

-- CreateIndex
CREATE INDEX "sapp_ref_mapel_jenjang_idx" ON "sapp_ref_mapel"("jenjang");

-- CreateIndex
CREATE UNIQUE INDEX "sapp_ref_mapel_jenjang_nama_kelasMin_key" ON "sapp_ref_mapel"("jenjang", "nama", "kelasMin");

-- CreateIndex
CREATE UNIQUE INDEX "sapp_ref_konsentrasi_kode_key" ON "sapp_ref_konsentrasi"("kode");

-- CreateIndex
CREATE INDEX "sapp_ref_capaian_fase_mapelKey_idx" ON "sapp_ref_capaian"("fase", "mapelKey");

-- CreateIndex
CREATE UNIQUE INDEX "sapp_ref_capaian_fase_mapelKey_elemen_key" ON "sapp_ref_capaian"("fase", "mapelKey", "elemen");

-- CreateIndex
CREATE UNIQUE INDEX "sapp_katalog_daftar_isi_jenjang_kelas_mapelKey_semester_key" ON "sapp_katalog_daftar_isi"("jenjang", "kelas", "mapelKey", "semester");

-- CreateIndex
CREATE INDEX "sapp_referensi_daftar_isi_kunci_idx" ON "sapp_referensi_daftar_isi"("kunci");

-- CreateIndex
CREATE UNIQUE INDEX "sapp_referensi_daftar_isi_kunci_hash_key" ON "sapp_referensi_daftar_isi"("kunci", "hash");

-- CreateIndex
CREATE INDEX "sapp_perangkat_teacherId_idx" ON "sapp_perangkat"("teacherId");

-- CreateIndex
CREATE INDEX "sapp_perangkat_jenjang_kelas_mapel_idx" ON "sapp_perangkat"("jenjang", "kelas", "mapel");

-- CreateIndex
CREATE UNIQUE INDEX "sapp_perangkat_dokumen_perangkatId_jenis_key" ON "sapp_perangkat_dokumen"("perangkatId", "jenis");
