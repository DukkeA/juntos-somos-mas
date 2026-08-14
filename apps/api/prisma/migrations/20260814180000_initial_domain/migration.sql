-- Extensions used by normalized fuzzy search.
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA extensions;

-- Prisma emits unqualified identifiers because the application connection uses
-- the app schema. Keep the migration safe when executed through Supabase tools.
SET search_path TO app, extensions;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "app";

-- CreateEnum
CREATE TYPE "ProfileRole" AS ENUM ('MEMBER', 'MODERATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "PublicationKind" AS ENUM ('CASE', 'AID', 'RESOURCE');

-- CreateEnum
CREATE TYPE "PublicationLifecycle" AS ENUM ('ACTIVE', 'RESOLVED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ModerationState" AS ENUM ('VISIBLE', 'UNDER_REVIEW', 'HIDDEN');

-- CreateEnum
CREATE TYPE "LocationVisibility" AS ENUM ('PUBLIC', 'AUTHENTICATED');

-- CreateEnum
CREATE TYPE "SubjectType" AS ENUM ('PERSON', 'PET');

-- CreateEnum
CREATE TYPE "CaseType" AS ENUM ('MISSING', 'FOUND');

-- CreateEnum
CREATE TYPE "AidDirection" AS ENUM ('OFFER', 'REQUEST');

-- CreateEnum
CREATE TYPE "AidCategory" AS ENUM ('WATER', 'FOOD', 'TRANSPORT', 'SHELTER', 'MEDICAL', 'SUPPLIES', 'VOLUNTEERING', 'ANIMAL_RESCUE', 'OTHER');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('COLLECTION_CENTER', 'SHELTER', 'COMMUNITY_KITCHEN', 'MEDICAL_POINT', 'VETERINARY_POINT', 'SUPPLY_DISTRIBUTION', 'OTHER');

-- CreateEnum
CREATE TYPE "ResourceSourceType" AS ENUM ('COMMUNITY', 'OFFICIAL');

-- CreateEnum
CREATE TYPE "CommunitySignalValue" AS ENUM ('CURRENT', 'OUTDATED');

-- CreateEnum
CREATE TYPE "AbuseReportReason" AS ENUM ('SPAM', 'FRAUD', 'PRIVACY', 'HARASSMENT', 'DUPLICATE', 'OTHER');

-- CreateEnum
CREATE TYPE "ModerationActionType" AS ENUM ('MARK_UNDER_REVIEW', 'HIDE', 'RESTORE', 'MARK_DUPLICATE', 'ARCHIVE');

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "publicAlias" VARCHAR(80) NOT NULL,
    "role" "ProfileRole" NOT NULL DEFAULT 'MEMBER',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publications" (
    "id" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "kind" "PublicationKind" NOT NULL,
    "lifecycle" "PublicationLifecycle" NOT NULL DEFAULT 'ACTIVE',
    "moderationState" "ModerationState" NOT NULL DEFAULT 'VISIBLE',
    "title" VARCHAR(120) NOT NULL,
    "summary" VARCHAR(1000) NOT NULL,
    "searchText" TEXT NOT NULL DEFAULT '',
    "departmentCode" VARCHAR(4) NOT NULL,
    "departmentName" VARCHAR(80) NOT NULL,
    "municipalityCode" VARCHAR(8) NOT NULL,
    "municipalityName" VARCHAR(100) NOT NULL,
    "neighborhood" VARCHAR(160),
    "address" VARCHAR(160),
    "directions" VARCHAR(400),
    "googleMapsUrl" VARCHAR(500),
    "locationVisibility" "LocationVisibility" NOT NULL DEFAULT 'PUBLIC',
    "canonicalPublicationId" UUID,
    "expiresAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "lastActivityAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "publications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "case_reports" (
    "publicationId" UUID NOT NULL,
    "subjectType" "SubjectType" NOT NULL,
    "caseType" "CaseType" NOT NULL,
    "displayName" VARCHAR(120) NOT NULL,
    "approximateAge" INTEGER,
    "description" VARCHAR(1500) NOT NULL,
    "distinguishingFeatures" VARCHAR(1000),
    "clothing" VARCHAR(1000),
    "species" VARCHAR(160),
    "breed" VARCHAR(160),
    "color" VARCHAR(160),
    "occurredAt" TIMESTAMPTZ(3) NOT NULL,
    "publicationConsent" BOOLEAN NOT NULL,

    CONSTRAINT "case_reports_pkey" PRIMARY KEY ("publicationId")
);

-- CreateTable
CREATE TABLE "aid_posts" (
    "publicationId" UUID NOT NULL,
    "direction" "AidDirection" NOT NULL,
    "category" "AidCategory" NOT NULL,
    "availability" VARCHAR(500) NOT NULL,

    CONSTRAINT "aid_posts_pkey" PRIMARY KEY ("publicationId")
);

-- CreateTable
CREATE TABLE "resource_places" (
    "publicationId" UUID NOT NULL,
    "resourceType" "ResourceType" NOT NULL,
    "openingHours" VARCHAR(500) NOT NULL,
    "requirements" VARCHAR(1000),
    "sourceType" "ResourceSourceType" NOT NULL DEFAULT 'COMMUNITY',
    "sourceUrl" VARCHAR(500),
    "lastConfirmedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resource_places_pkey" PRIMARY KEY ("publicationId")
);

-- CreateTable
CREATE TABLE "publication_contacts" (
    "publicationId" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(24) NOT NULL,
    "allowsWhatsapp" BOOLEAN NOT NULL DEFAULT true,
    "consent" BOOLEAN NOT NULL,

    CONSTRAINT "publication_contacts_pkey" PRIMARY KEY ("publicationId")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "publicationId" UUID NOT NULL,
    "storagePath" VARCHAR(500) NOT NULL,
    "mimeType" VARCHAR(80) NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "altText" VARCHAR(240) NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_signals" (
    "id" UUID NOT NULL,
    "publicationId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "value" "CommunitySignalValue" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "community_signals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_notes" (
    "id" UUID NOT NULL,
    "publicationId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "body" VARCHAR(500) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "community_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "abuse_reports" (
    "id" UUID NOT NULL,
    "publicationId" UUID NOT NULL,
    "reporterId" UUID NOT NULL,
    "reason" "AbuseReportReason" NOT NULL,
    "details" VARCHAR(500),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMPTZ(3),

    CONSTRAINT "abuse_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "moderation_actions" (
    "id" UUID NOT NULL,
    "publicationId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "action" "ModerationActionType" NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "previousState" "ModerationState" NOT NULL,
    "newState" "ModerationState" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "moderation_actions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_access_logs" (
    "id" UUID NOT NULL,
    "publicationId" UUID NOT NULL,
    "viewerId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_access_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "publications_kind_lifecycle_moderationState_lastActivityAt_idx" ON "publications"("kind", "lifecycle", "moderationState", "lastActivityAt" DESC);

-- CreateIndex
CREATE INDEX "publications_departmentCode_municipalityCode_kind_lifecycle_idx" ON "publications"("departmentCode", "municipalityCode", "kind", "lifecycle");

-- CreateIndex
CREATE INDEX "publications_authorId_createdAt_idx" ON "publications"("authorId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "publications_expiresAt_idx" ON "publications"("expiresAt");

-- CreateIndex
CREATE INDEX "case_reports_subjectType_caseType_occurredAt_idx" ON "case_reports"("subjectType", "caseType", "occurredAt" DESC);

-- CreateIndex
CREATE INDEX "aid_posts_direction_category_idx" ON "aid_posts"("direction", "category");

-- CreateIndex
CREATE INDEX "resource_places_resourceType_lastConfirmedAt_idx" ON "resource_places"("resourceType", "lastConfirmedAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_storagePath_key" ON "media_assets"("storagePath");

-- CreateIndex
CREATE INDEX "media_assets_publicationId_position_idx" ON "media_assets"("publicationId", "position");

-- CreateIndex
CREATE INDEX "community_signals_publicationId_value_updatedAt_idx" ON "community_signals"("publicationId", "value", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "community_signals_publicationId_userId_key" ON "community_signals"("publicationId", "userId");

-- CreateIndex
CREATE INDEX "community_notes_publicationId_createdAt_idx" ON "community_notes"("publicationId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "community_notes_authorId_createdAt_idx" ON "community_notes"("authorId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "abuse_reports_publicationId_createdAt_idx" ON "abuse_reports"("publicationId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "abuse_reports_publicationId_reporterId_key" ON "abuse_reports"("publicationId", "reporterId");

-- CreateIndex
CREATE INDEX "moderation_actions_publicationId_createdAt_idx" ON "moderation_actions"("publicationId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "contact_access_logs_viewerId_createdAt_idx" ON "contact_access_logs"("viewerId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "contact_access_logs_publicationId_createdAt_idx" ON "contact_access_logs"("publicationId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "publications" ADD CONSTRAINT "publications_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publications" ADD CONSTRAINT "publications_canonicalPublicationId_fkey" FOREIGN KEY ("canonicalPublicationId") REFERENCES "publications"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "case_reports" ADD CONSTRAINT "case_reports_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aid_posts" ADD CONSTRAINT "aid_posts_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resource_places" ADD CONSTRAINT "resource_places_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publication_contacts" ADD CONSTRAINT "publication_contacts_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_signals" ADD CONSTRAINT "community_signals_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_signals" ADD CONSTRAINT "community_signals_userId_fkey" FOREIGN KEY ("userId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_notes" ADD CONSTRAINT "community_notes_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_notes" ADD CONSTRAINT "community_notes_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abuse_reports" ADD CONSTRAINT "abuse_reports_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abuse_reports" ADD CONSTRAINT "abuse_reports_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moderation_actions" ADD CONSTRAINT "moderation_actions_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moderation_actions" ADD CONSTRAINT "moderation_actions_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contact_access_logs" ADD CONSTRAINT "contact_access_logs_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "publications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contact_access_logs" ADD CONSTRAINT "contact_access_logs_viewerId_fkey" FOREIGN KEY ("viewerId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Search and exposure hardening not represented by Prisma's declarative model.
CREATE INDEX "publications_searchText_trgm_idx"
ON "publications" USING GIN ("searchText" gin_trgm_ops);

REVOKE ALL ON SCHEMA app FROM PUBLIC;
REVOKE ALL ON SCHEMA app FROM anon;
REVOKE ALL ON SCHEMA app FROM authenticated;
