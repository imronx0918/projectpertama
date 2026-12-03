-- AlterTable
ALTER TABLE "Experience" ADD COLUMN "descriptionEn" TEXT;
ALTER TABLE "Experience" ADD COLUMN "roleEn" TEXT;

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Product" (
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
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "buyerName" TEXT NOT NULL,
    "buyerEmail" TEXT NOT NULL,
    "buyerWhatsapp" TEXT NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'id',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "midtransToken" TEXT,
    "paymentType" TEXT,
    "paidAt" DATETIME,
    "accessToken" TEXT NOT NULL,
    "adminNote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "OrderItem" (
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
    CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
-- Data: kategori lama (string) -> tabel Category
INSERT INTO "Category" ("id", "kind", "name", "slug", "sortOrder", "createdAt")
SELECT lower(hex(randomblob(12))), 'PROJECT',
  CASE "category" WHEN 'WEB' THEN 'Web App' WHEN 'MOBILE' THEN 'Mobile App' WHEN 'SYSTEM' THEN 'DevOps & Server' WHEN 'IOT' THEN 'IoT & Hardware' WHEN 'DESIGN' THEN 'UI/UX Design' ELSE "category" END,
  lower("category"), 0, CURRENT_TIMESTAMP
FROM (SELECT DISTINCT "category" FROM "Project");
INSERT INTO "Category" ("id", "kind", "name", "slug", "sortOrder", "createdAt")
SELECT lower(hex(randomblob(12))), 'SKILL',
  CASE "category" WHEN 'WEB' THEN 'Web & App Dev' WHEN 'SERVER' THEN 'Linux & Server' WHEN 'DESIGN' THEN 'UI/UX & Design' WHEN 'IOT' THEN 'IoT & Hardware' ELSE "category" END,
  lower("category"), 0, CURRENT_TIMESTAMP
FROM (SELECT DISTINCT "category" FROM "Skill");
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Profile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "displayName" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "roleEn" TEXT,
    "roles" TEXT NOT NULL DEFAULT '',
    "rolesEn" TEXT NOT NULL DEFAULT '',
    "headline" TEXT NOT NULL,
    "headlineEn" TEXT,
    "tagline" TEXT NOT NULL,
    "taglineEn" TEXT,
    "bio" TEXT NOT NULL,
    "bioEn" TEXT,
    "avatarUrl" TEXT,
    "location" TEXT,
    "email" TEXT,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "statusText" TEXT NOT NULL DEFAULT 'Menerima Proyek',
    "statusTextEn" TEXT,
    "whatsapp" TEXT,
    "youtubeUrl" TEXT,
    "behanceUrl" TEXT,
    "githubUrl" TEXT,
    "linkedinUrl" TEXT,
    "instagramUrl" TEXT,
    "tiktokUrl" TEXT,
    "accentPrimary" TEXT NOT NULL DEFAULT '#E62129',
    "accentSecondary" TEXT NOT NULL DEFAULT '#F08519',
    "yearsExperience" INTEGER NOT NULL DEFAULT 0,
    "projectsCompleted" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Profile" ("accentPrimary", "accentSecondary", "avatarUrl", "bio", "displayName", "email", "githubUrl", "headline", "id", "instagramUrl", "isAvailable", "linkedinUrl", "location", "projectsCompleted", "role", "statusText", "tagline", "tiktokUrl", "updatedAt", "yearsExperience") SELECT "accentPrimary", "accentSecondary", "avatarUrl", "bio", "displayName", "email", "githubUrl", "headline", "id", "instagramUrl", "isAvailable", "linkedinUrl", "location", "projectsCompleted", "role", "statusText", "tagline", "tiktokUrl", "updatedAt", "yearsExperience" FROM "Profile";
DROP TABLE "Profile";
ALTER TABLE "new_Profile" RENAME TO "Profile";
CREATE TABLE "new_Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "titleEn" TEXT,
    "summary" TEXT NOT NULL,
    "summaryEn" TEXT,
    "description" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "gallery" TEXT NOT NULL DEFAULT '[]',
    "videoUrl" TEXT,
    "thumbnail" TEXT,
    "techStack" TEXT NOT NULL,
    "demoUrl" TEXT,
    "repoUrl" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Project_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Project" ("createdAt", "demoUrl", "description", "featured", "id", "repoUrl", "slug", "sortOrder", "summary", "techStack", "thumbnail", "title", "updatedAt", "categoryId") SELECT "createdAt", "demoUrl", "description", "featured", "id", "repoUrl", "slug", "sortOrder", "summary", "techStack", "thumbnail", "title", "updatedAt", (SELECT c."id" FROM "Category" c WHERE c."kind" = 'PROJECT' AND c."slug" = lower("Project"."category")) FROM "Project";
DROP TABLE "Project";
ALTER TABLE "new_Project" RENAME TO "Project";
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");
CREATE INDEX "Project_featured_sortOrder_idx" ON "Project"("featured", "sortOrder");
CREATE TABLE "new_Skill" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'code',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Skill_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Skill" ("createdAt", "icon", "id", "level", "name", "sortOrder", "categoryId") SELECT "createdAt", "icon", "id", "level", "name", "sortOrder", (SELECT c."id" FROM "Category" c WHERE c."kind" = 'SKILL' AND c."slug" = lower("Skill"."category")) FROM "Skill";
DROP TABLE "Skill";
ALTER TABLE "new_Skill" RENAME TO "Skill";
CREATE INDEX "Skill_categoryId_sortOrder_idx" ON "Skill"("categoryId", "sortOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Category_kind_sortOrder_idx" ON "Category"("kind", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Category_kind_slug_key" ON "Category"("kind", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_isActive_type_sortOrder_idx" ON "Product"("isActive", "type", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Order_code_key" ON "Order"("code");

-- CreateIndex
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");


-- Warna aksen bawaan lama (cyan/emerald) -> warna logo ZARS; warna yang sudah diubah pemilik dibiarkan
UPDATE "Profile" SET "accentPrimary" = '#E62129' WHERE upper("accentPrimary") = '#38BDF8';
UPDATE "Profile" SET "accentSecondary" = '#F08519' WHERE upper("accentSecondary") = '#10B981';
