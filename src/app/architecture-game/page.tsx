import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Red Bird Lab | Nico Study Hub",
  description: "90 ejercicios interactivos de AWS y System Design",
};

export default function ArchitectureGamePage() {
  return (
    <main className="architecture-game">
      <header className="architecture-game-bar">
        <Link href="/dashboard" aria-label="Volver a Nico Study Hub">← Volver al Dashboard</Link>
        <span>Architecture Game · 90 misiones</span>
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
