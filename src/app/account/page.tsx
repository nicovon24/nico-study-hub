import Link from "next/link";
import { redirect } from "next/navigation";
import { currentGoogleUser } from "@/lib/access";
import { signOut } from "@/auth";
export default async function AccountPage(){
 const user=await currentGoogleUser();if(!user)redirect("/login");
 return <main className="account-page"><section className="card stack"><Link href="/dashboard" className="secondary">← Dashboard</Link><h1>Mi cuenta</h1><p>{user.name}</p><p className="muted">{user.email}</p><p>Tu historial de exámenes, favoritos y arquitecturas se sincroniza con esta cuenta.</p><form action={async()=>{"use server";await signOut({redirectTo:"/dashboard"});}}><button className="secondary">Cerrar sesión</button></form></section></main>;
}
