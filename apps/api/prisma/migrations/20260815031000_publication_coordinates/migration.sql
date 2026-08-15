SET search_path TO app, extensions;

-- CreateEnum
CREATE TYPE "LocationSource" AS ENUM (
    'GOOGLE_LINK',
    'MANUAL_PIN',
    'MUNICIPALITY_CENTROID'
);

-- CreateEnum
CREATE TYPE "LocationPrecision" AS ENUM (
    'EXACT',
    'APPROXIMATE',
    'MUNICIPALITY'
);

-- AlterTable
ALTER TABLE "publications"
    ADD COLUMN "latitude" DECIMAL(9,6),
    ADD COLUMN "longitude" DECIMAL(9,6),
    ADD COLUMN "locationSource" "LocationSource",
    ADD COLUMN "locationPrecision" "LocationPrecision";

-- A mappable publication must have a complete, valid coordinate pair and
-- enough metadata to communicate how that point was obtained.
ALTER TABLE "publications"
    ADD CONSTRAINT "publications_coordinates_complete_check" CHECK (
        ("latitude" IS NULL AND "longitude" IS NULL AND "locationSource" IS NULL AND "locationPrecision" IS NULL)
        OR
        (
            "latitude" BETWEEN -90 AND 90
            AND "longitude" BETWEEN -180 AND 180
            AND "locationSource" IS NOT NULL
            AND "locationPrecision" IS NOT NULL
        )
    );

-- Supports the bounding-box query used by the public map endpoint while
-- keeping the columns directly writable through Prisma.
CREATE INDEX "publications_latitude_longitude_kind_lifecycle_idx"
ON "publications"("latitude", "longitude", "kind", "lifecycle");
