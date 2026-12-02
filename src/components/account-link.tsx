import Link from "next/link";
import { currentGoogleUser } from "@/lib/access";
export async function AccountLink(){
 const user=await currentGoogleUser();
 return <Link href={user?"/account":"/login"} className="secondary account-link">{user?"Mi cuenta":"Conectar Google"}</Link>;
}
