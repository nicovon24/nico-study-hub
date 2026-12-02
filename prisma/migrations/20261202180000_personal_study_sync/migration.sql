-- CreateTable
CREATE TABLE "GameProfile" (
    "userId" TEXT NOT NULL,
    "lastMission" TEXT NOT NULL DEFAULT 'tutorial',
    "lastByCampaign" JSONB NOT NULL DEFAULT '{}',
    "skipped" BOOLEAN NOT NULL DEFAULT false,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameProfile_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "GameProgress" (
    "userId" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "state" JSONB NOT NULL,
    "draft" TEXT NOT NULL DEFAULT '',
    "revision" INTEGER NOT NULL DEFAULT 1,
    "completedAt" TIMESTAMP(3),
    "importedCompletion" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameProgress_pkey" PRIMARY KEY ("userId","missionId")
);

-- CreateTable
CREATE TABLE "GameAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "nodes" JSONB NOT NULL,
    "eventIndex" INTEGER NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameBookmark" (
    "userId" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameBookmark_pkey" PRIMARY KEY ("userId","missionId")
);

-- CreateTable
CREATE TABLE "SavedArchitecture" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nodes" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedArchitecture_pkey" PRIMARY KEY ("userId","id")
);

-- CreateTable
CREATE TABLE "BrowserImport" (
    "sourceUserId" TEXT NOT NULL,
    "destinationUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BrowserImport_pkey" PRIMARY KEY ("sourceUserId")
);

-- CreateIndex
CREATE INDEX "GameAttempt_userId_missionId_createdAt_idx" ON "GameAttempt"("userId", "missionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "GameAttempt_userId_requestId_key" ON "GameAttempt"("userId", "requestId");

-- CreateIndex
CREATE INDEX "SavedArchitecture_userId_createdAt_idx" ON "SavedArchitecture"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "GameProfile" ADD CONSTRAINT "GameProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameProgress" ADD CONSTRAINT "GameProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameAttempt" ADD CONSTRAINT "GameAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBookmark" ADD CONSTRAINT "GameBookmark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedArchitecture" ADD CONSTRAINT "SavedArchitecture_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrowserImport" ADD CONSTRAINT "BrowserImport_sourceUserId_fkey" FOREIGN KEY ("sourceUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrowserImport" ADD CONSTRAINT "BrowserImport_destinationUserId_fkey" FOREIGN KEY ("destinationUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

