import Link from "next/link";
import { requireUserId } from "@/lib/access";
import { Navigation } from "@/components/navigation";
import { AccountLink } from "@/components/account-link";
import { ThemeToggle } from "@/components/theme";

export default async function StudyLayout({children}: {children: React.ReactNode}) {
  await requireUserId();
  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/dashboard" className="brand"><span className="brand-mark">N</span><span>Nico Study Hub<small>ESPACIO PERSONAL</small></span></Link>
      <Navigation/>
      <div className="sidebar-bottom"><AccountLink/><ThemeToggle/></div>
    </aside>
    <main className="workspace">{children}</main>
  </div>;
}
