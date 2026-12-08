-- Midtrans diganti iPaymu: midtransToken dibuang (prod tak pernah memakainya), kolom sesi iPaymu ditambah.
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
    "paymentMethod" TEXT NOT NULL DEFAULT 'IPAYMU',
    "paymentUrl" TEXT,
    "paymentSession" TEXT,
    "gatewayTrxId" TEXT,
    "paymentType" TEXT,
    "paidAt" DATETIME,
    "accessToken" TEXT NOT NULL,
    "customerId" TEXT,
    "adminNote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Order" ("accessToken", "adminNote", "buyerEmail", "buyerName", "buyerWhatsapp", "code", "createdAt", "customerId", "id", "lang", "paidAt", "paymentMethod", "paymentType", "status", "total", "updatedAt") SELECT "accessToken", "adminNote", "buyerEmail", "buyerName", "buyerWhatsapp", "code", "createdAt", "customerId", "id", "lang", "paidAt", "paymentMethod", "paymentType", "status", "total", "updatedAt" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE UNIQUE INDEX "Order_code_key" ON "Order"("code");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");
CREATE INDEX "Order_customerId_createdAt_idx" ON "Order"("customerId", "createdAt");
UPDATE "Order" SET "paymentMethod" = 'IPAYMU' WHERE "paymentMethod" = 'MIDTRANS';
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

