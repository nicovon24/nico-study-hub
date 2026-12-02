import Link from "next/link";
import { googleAuthEnabled, signIn } from "@/auth";
export default function Login(){
 return <main className="account-page"><div className="card stack"><Link href="/dashboard" className="secondary">← Volver</Link><h1>Tu cuenta de estudio</h1><p className="muted">Conectá Google para continuar tus exámenes y arquitecturas desde cualquier dispositivo.</p>{googleAuthEnabled?<form action={async()=>{"use server";await signIn("google",{redirectTo:"/account"});}}><button className="button" type="submit">Iniciar sesión con Google</button></form>:<p className="muted">Google todavía no está configurado en este entorno.</p>}<Link href="/dashboard" className="secondary">Continuar como invitado</Link></div></main>;
}
