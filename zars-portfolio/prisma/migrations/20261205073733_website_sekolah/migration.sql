-- CreateTable
CREATE TABLE "SchoolTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "targetAudience" TEXT NOT NULL,
    "themeColor" TEXT NOT NULL,
    "oneTimePrice" INTEGER NOT NULL,
    "annualPrice" INTEGER NOT NULL,
    "badge" TEXT,
    "features" TEXT NOT NULL DEFAULT '[]',
    "highlights" TEXT NOT NULL DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "SchoolTemplate_slug_key" ON "SchoolTemplate"("slug");

-- CreateIndex
CREATE INDEX "SchoolTemplate_isActive_sortOrder_idx" ON "SchoolTemplate"("isActive", "sortOrder");
