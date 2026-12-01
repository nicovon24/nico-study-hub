CREATE TABLE "CatalogArtifact" (
  "key" TEXT NOT NULL,
  "digest" TEXT NOT NULL,
  "data" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CatalogArtifact_pkey" PRIMARY KEY ("key", "digest")
);
CREATE INDEX "CatalogArtifact_key_createdAt_idx" ON "CatalogArtifact"("key", "createdAt");
