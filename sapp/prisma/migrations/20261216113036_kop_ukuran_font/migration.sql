-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_sapp_school_config" (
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
    "kopUkuranInstansi" INTEGER NOT NULL DEFAULT 12,
    "kopUkuranSekolah" INTEGER NOT NULL DEFAULT 16,
    "kopUkuranAlamat" INTEGER NOT NULL DEFAULT 10,
    "kopUkuranKontak" INTEGER NOT NULL DEFAULT 9,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_sapp_school_config" ("alamat", "email", "id", "instansiInduk1", "instansiInduk2", "jenjangUtama", "kepalaSekolah", "kertasDefault", "kota", "logoDataUrl", "logoKananUrl", "namaSekolah", "nipKepala", "npsn", "telepon", "updatedAt", "website") SELECT "alamat", "email", "id", "instansiInduk1", "instansiInduk2", "jenjangUtama", "kepalaSekolah", "kertasDefault", "kota", "logoDataUrl", "logoKananUrl", "namaSekolah", "nipKepala", "npsn", "telepon", "updatedAt", "website" FROM "sapp_school_config";
DROP TABLE "sapp_school_config";
ALTER TABLE "new_sapp_school_config" RENAME TO "sapp_school_config";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
