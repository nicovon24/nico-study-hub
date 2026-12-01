import "server-only";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { STUDY_COOKIE, browserSubject, validBrowserToken } from "@/lib/browser-identity";
import { cache } from "react";

export const requireUserId = cache(async () => {
  const token = (await cookies()).get(STUDY_COOKIE)?.value;
  if (!validBrowserToken(token)) throw new Error("Identidad de navegador requerida");
  const providerSubject = browserSubject(token);
  const where = { provider_providerSubject: { provider: "browser", providerSubject } };
  const existing = await db().user.findUnique({ where, select: { id: true } });
  if (existing) return existing.id;
  const user = await db().user.upsert({
    where,
    create: { provider: "browser", providerSubject },
    update: {},
    select: { id: true },
  });
  return user.id;
});
