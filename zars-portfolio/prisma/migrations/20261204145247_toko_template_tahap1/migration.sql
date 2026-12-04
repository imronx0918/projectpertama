-- AlterTable
ALTER TABLE "Profile" ADD COLUMN "paymentInfo" TEXT;
ALTER TABLE "Profile" ADD COLUMN "paymentInfoEn" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "buyerName" TEXT NOT NULL,
    "buyerEmail" TEXT NOT NULL,
    "buyerWhatsapp" TEXT NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'id',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "paymentMethod" TEXT NOT NULL DEFAULT 'MIDTRANS',
    "midtransToken" TEXT,
    "paymentType" TEXT,
    "paidAt" DATETIME,
    "accessToken" TEXT NOT NULL,
    "adminNote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Order" ("accessToken", "adminNote", "buyerEmail", "buyerName", "buyerWhatsapp", "code", "createdAt", "id", "lang", "midtransToken", "paidAt", "paymentType", "status", "total", "updatedAt") SELECT "accessToken", "adminNote", "buyerEmail", "buyerName", "buyerWhatsapp", "code", "createdAt", "id", "lang", "midtransToken", "paidAt", "paymentType", "status", "total", "updatedAt" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE UNIQUE INDEX "Order_code_key" ON "Order"("code");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");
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
    CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_OrderItem" ("brief", "briefAt", "briefFiles", "deliveryNote", "downloadCount", "id", "orderId", "price", "productId", "title", "type", "workStatus") SELECT "brief", "briefAt", "briefFiles", "deliveryNote", "downloadCount", "id", "orderId", "price", "productId", "title", "type", "workStatus" FROM "OrderItem";
DROP TABLE "OrderItem";
ALTER TABLE "new_OrderItem" RENAME TO "OrderItem";
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "summary" TEXT NOT NULL,
    "summaryEn" TEXT,
    "description" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "price" INTEGER NOT NULL,
    "thumbnail" TEXT,
    "gallery" TEXT NOT NULL DEFAULT '[]',
    "filePath" TEXT,
    "fileName" TEXT,
    "deliveryDays" INTEGER,
    "briefHint" TEXT,
    "briefHintEn" TEXT,
    "category" TEXT NOT NULL DEFAULT 'lainnya',
    "demoUrl" TEXT,
    "customPrice" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Product" ("briefHint", "briefHintEn", "createdAt", "deliveryDays", "description", "descriptionEn", "fileName", "filePath", "gallery", "id", "isActive", "price", "slug", "sortOrder", "summary", "summaryEn", "thumbnail", "title", "titleEn", "type", "updatedAt") SELECT "briefHint", "briefHintEn", "createdAt", "deliveryDays", "description", "descriptionEn", "fileName", "filePath", "gallery", "id", "isActive", "price", "slug", "sortOrder", "summary", "summaryEn", "thumbnail", "title", "titleEn", "type", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_isActive_type_sortOrder_idx" ON "Product"("isActive", "type", "sortOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
