"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const links=[["Dashboard","/dashboard","◈"],["AWS","/aws","☁"],["Claude","/claude","✳"],["Interviews","/interviews","▤"],["History","/history","↺"],["Analytics","/analytics","▥"]] as const;
export function Navigation(){
  const path=usePathname();
  return <nav aria-label="Navegación principal">{links.map(([label,href,icon])=><Link href={href} key={href} aria-current={path===href||path.startsWith(href+"/")?"page":undefined}><span aria-hidden>{icon}</span>{label}</Link>)}</nav>;
}
