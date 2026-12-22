-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'APPROVED');

-- CreateTable
CREATE TABLE "ProductSize" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "price" DOUBLE PRECISION,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductSize_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductSize_productId_label_key" ON "ProductSize"("productId", "label");

-- CreateIndex
CREATE INDEX "Review_productId_status_idx" ON "Review"("productId", "status");

-- AddForeignKey
ALTER TABLE "ProductSize" ADD CONSTRAINT "ProductSize_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Ratings are 1-5 stars
ALTER TABLE "Review" ADD CONSTRAINT "Review_rating_range" CHECK ("rating" BETWEEN 1 AND 5);

-- Backfill: turn each product's legacy sizes[] into ProductSize rows.
-- Labels are trimmed + upper-cased and de-duplicated; standard sizes are
-- ordered XS→5XL, anything else keeps the order it was entered in.
-- Each size starts with the product's current stock (stock was not tracked
-- per size before), so the admin should review these products.
INSERT INTO "ProductSize" ("id", "productId", "label", "price", "stock", "sortOrder")
SELECT
  'ps_' || substr(md5(p."id" || ':' || x.label), 1, 24),
  p."id",
  x.label,
  NULL,
  p."stock",
  COALESCE(array_position(
    ARRAY['XXS','XS','S','M','L','XL','XXL','2XL','XXXL','3XL','4XL','5XL'], x.label
  ), 100 + x.ord)
FROM "Product" p
CROSS JOIN LATERAL (
  SELECT upper(btrim(s)) AS label, min(o)::int AS ord
  FROM unnest(p."sizes") WITH ORDINALITY AS u(s, o)
  WHERE btrim(s) <> ''
  GROUP BY upper(btrim(s))
) x;

-- Keep the legacy column tidy and in the same order
UPDATE "Product" p
SET "sizes" = sub.labels
FROM (
  SELECT "productId", array_agg("label" ORDER BY "sortOrder") AS labels
  FROM "ProductSize" GROUP BY "productId"
) sub
WHERE sub."productId" = p."id";
