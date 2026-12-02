import "server-only";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { STUDY_COOKIE, browserSubject, validBrowserToken } from "@/lib/browser-identity";
import { cache } from "react";
import { auth, googleAuthEnabled } from "@/auth";

export const currentGoogleUser = cache(async () => {
  if(!googleAuthEnabled)return null;
  const session=await auth();
  return session?.user?.id?{id:session.user.id,name:session.user.name??"Google",email:session.user.email??null}:null;
});

export const requireUserId = cache(async () => {
  const signedIn=await currentGoogleUser();
  if(signedIn)return signedIn.id;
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
