"use client";
import { useEffect } from "react";

export function ThemeToggle() {
  useEffect(() => {
    const value = localStorage.getItem("study-theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = value;
  }, []);
  function toggle() {
    const next = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("study-theme", next ? "dark" : "light");
  }
  return <button className="secondary" type="button" aria-label="Cambiar tema" onClick={toggle}>◐ Tema</button>;
}
