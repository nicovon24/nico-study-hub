import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Nico Study Hub", description: "Plataforma personal de estudio" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
