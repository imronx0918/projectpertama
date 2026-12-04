-- AlterTable
ALTER TABLE "Product" ADD COLUMN "priceHemat" INTEGER;

-- CreateTable
CREATE TABLE "Addon" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL DEFAULT '',
    "price" INTEGER NOT NULL,
    "forever" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_OrderItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "productId" TEXT,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "brief" TEXT,
    "briefFiles" TEXT NOT NULL DEFAULT '[]',
    "briefAt" DATETIME,
    "workStatus" TEXT,
    "deliveryNote" TEXT,
    "variant" TEXT NOT NULL DEFAULT 'TEMPLATE',
    "invitationId" TEXT,
    "addons" TEXT NOT NULL DEFAULT '[]',
    "activeDays" INTEGER,
    CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_OrderItem" ("brief", "briefAt", "briefFiles", "deliveryNote", "downloadCount", "id", "invitationId", "orderId", "price", "productId", "title", "type", "variant", "workStatus") SELECT "brief", "briefAt", "briefFiles", "deliveryNote", "downloadCount", "id", "invitationId", "orderId", "price", "productId", "title", "type", "variant", "workStatus" FROM "OrderItem";
DROP TABLE "OrderItem";
ALTER TABLE "new_OrderItem" RENAME TO "OrderItem";
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");
CREATE INDEX "OrderItem_invitationId_idx" ON "OrderItem"("invitationId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- Data: produk undangan lama dipetakan ke 3 paket (price = Terima Beres, customPrice = Eksklusif).
UPDATE "Product" SET "priceHemat" = 75000 WHERE "type" = 'INVITATION' AND "priceHemat" IS NULL;

-- Data: add-on awal.
INSERT INTO "Addon" ("id", "name", "nameEn", "price", "forever", "isActive", "sortOrder", "createdAt", "updatedAt") VALUES
  ('addon_kilat',    'Layanan Kilat (< 6 jam selesai)',     'Express service (done < 6 hours)',  35000,  false, true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('addon_myid',     'Custom Domain .my.id (1 tahun)',      'Custom .my.id domain (1 year)',     50000,  false, true, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('addon_com',      'Custom Domain .com (1 tahun)',        'Custom .com domain (1 year)',       190000, false, true, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('addon_galeri',   'Tambah Galeri Foto (>15 foto) / Video','Extra photo gallery (>15) / video', 20000,  false, true, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('addon_selamanya','Perpanjangan Masa Aktif Selamanya',   'Lifetime active period',            50000,  true,  true, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
