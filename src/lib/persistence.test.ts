import "dotenv/config";
import { expect, test } from "vitest";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";

test.skipIf(!process.env.DATABASE_URL || process.env.STUDY_DB_ENV !== "development" || process.env.CI)("independent attempts and composite ownership on dev Neon", async () => {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  const rollback = new Error("test rollback");
  try {
    await expect(prisma.$transaction(async tx => {
      const user = await tx.user.create({ data: { provider: "test", providerSubject: randomUUID() } });
      const other = await tx.user.create({ data: { provider: "test", providerSubject: randomUUID() } });
      const session = () => tx.studySession.create({ data: { userId: user.id, module: "aws", trackId: "clf", mode: "PRACTICE", filters: {}, items: [] } });
      const [first, second] = [await session(), await session()];
      const attempt = { userId: user.id, questionId: "synthetic", questionVersion: "1", locale: "en", module: "aws", trackId: "clf", topic: "test", type: "single", selectedOptionIds: ["a"], outcome: "CORRECT" as const, score: 1, responseSeconds: 1, feedback: "synthetic", snapshot: {} };
      await tx.questionAttempt.create({ data: { ...attempt, sessionId: first.id } });
      await tx.questionAttempt.create({ data: { ...attempt, sessionId: second.id } });
      expect(await tx.questionAttempt.count({ where: { userId: user.id, questionId: "synthetic" } })).toBe(2);
      expect(await tx.questionAttempt.count({ where: { userId: other.id } })).toBe(0);
      throw rollback;
    }, { timeout: 20000, maxWait: 15000 })).rejects.toBe(rollback);
  } finally {
    await prisma.$disconnect();
  }
}, 40000);
