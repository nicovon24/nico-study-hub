import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { currentGoogleUser } from "@/lib/access";
import { signOut } from "@/auth";
import { db } from "@/lib/db";
import { STUDY_COOKIE,validBrowserToken,browserSubject } from "@/lib/browser-identity";
import { ImportButton } from "./import-button";
export default async function AccountPage(){
 const user=await currentGoogleUser();if(!user)redirect("/login");
 const token=(await cookies()).get(STUDY_COOKIE)?.value;
 const sessions=validBrowserToken(token)?await db().studySession.count({where:{user:{provider:"browser",providerSubject:browserSubject(token)}}}):0;
 return <main className="account-page"><section className="card stack"><Link href="/dashboard" className="secondary">← Dashboard</Link><h1>Mi cuenta</h1><p>{user.name}</p><p className="muted">{user.email}</p><p>Tu historial de exámenes, favoritos y arquitecturas se sincroniza con esta cuenta.</p><h2>Avance anterior</h2><p className="muted">Importá los datos de este navegador solamente si te pertenecen. El avance existente de la cuenta se conserva.</p><ImportButton accountId={user.id} sessions={sessions}/><form action={async()=>{"use server";await signOut({redirectTo:"/dashboard"});}}><button className="secondary">Cerrar sesión</button></form></section></main>;
}
