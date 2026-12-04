-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN "invitationId" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "templateKey" TEXT;

-- CreateTable
CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "productId" TEXT,
    "templateKey" TEXT NOT NULL,
    "editTokenHash" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "disabled" BOOLEAN NOT NULL DEFAULT false,
    "activeUntilOverride" DATETIME,
    "mediaPurgedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "InvitationWish" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "invitationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "attend" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "message" TEXT NOT NULL DEFAULT '',
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InvitationWish_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "Invitation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_slug_key" ON "Invitation"("slug");

-- CreateIndex
CREATE INDEX "Invitation_createdAt_idx" ON "Invitation"("createdAt");

-- CreateIndex
CREATE INDEX "InvitationWish_invitationId_createdAt_idx" ON "InvitationWish"("invitationId", "createdAt");

-- CreateIndex
CREATE INDEX "OrderItem_invitationId_idx" ON "OrderItem"("invitationId");
