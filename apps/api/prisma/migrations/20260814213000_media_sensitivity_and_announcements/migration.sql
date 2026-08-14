SET search_path TO app, extensions;

-- CreateEnum
CREATE TYPE "AnnouncementStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- AlterTable
ALTER TABLE "media_assets"
ADD COLUMN "isSensitive" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "announcements" (
    "id" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "body" VARCHAR(500) NOT NULL,
    "linkUrl" VARCHAR(500),
    "linkLabel" VARCHAR(60),
    "storagePath" VARCHAR(500),
    "imageAltText" VARCHAR(240),
    "isSensitive" BOOLEAN NOT NULL DEFAULT false,
    "status" "AnnouncementStatus" NOT NULL DEFAULT 'DRAFT',
    "position" INTEGER NOT NULL DEFAULT 0,
    "startsAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "announcements_storagePath_key" ON "announcements"("storagePath");

-- CreateIndex
CREATE INDEX "announcements_status_startsAt_endsAt_idx" ON "announcements"("status", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "announcements_status_position_startsAt_idx" ON "announcements"("status", "position", "startsAt" DESC);

-- CreateIndex
CREATE INDEX "announcements_authorId_createdAt_idx" ON "announcements"("authorId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "announcements"
ADD CONSTRAINT "announcements_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
