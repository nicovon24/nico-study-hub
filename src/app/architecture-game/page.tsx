import type { Metadata } from "next";
import Link from "next/link";
import { AccountLink } from "@/components/account-link";
import { StudyThemeSync } from "@/components/theme";

export const metadata: Metadata = {
  title: "Red Bird Lab | Nico Study Hub",
  description: "120 ejercicios interactivos de AWS y System Design",
};

export default function ArchitectureGamePage() {
  return (
    <main className="architecture-game">
      <StudyThemeSync/>
      <header className="architecture-game-bar">
        <div className="architecture-game-heading">
          <Link className="secondary architecture-game-back" href="/dashboard" aria-label="Volver a Nico Study Hub" title="Volver al Dashboard">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h11"/></svg>
            <span className="sr-only">Dashboard</span>
          </Link>
          <h1 className="sr-only">Architecture Game</h1>
        </div>
        <div className="architecture-account"><AccountLink/></div>
      </header>
      <iframe
        className="architecture-game-frame"
        src="/architecture-game/lab/index.html"
        title="Red Bird Lab — simulador de arquitectura"
        allow="fullscreen"
        allowFullScreen
      />
    </main>
  );
}
