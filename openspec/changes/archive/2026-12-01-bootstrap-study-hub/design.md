# Design
## Context
Repositorio sin código; infraestructura existente y GitHub público.
## Goals / Non-Goals
**Goals:** scaffold mínimo, herramientas reproducibles y prueba real de arranque.
**Non-Goals:** autenticación, migraciones remotas, catálogo y UI definitiva.
## Decisions
Next.js App Router y Tailwind 4; Prisma 7 estable con configuración de migraciones preparada sin conexión real. Node 24 LTS como baseline CI, compatible con Node 26 local. npm lockfile, ESLint, Vitest, Playwright Chromium. Página mínima sin datos ni fuentes remotas. CI sin secretos.
## Risks / Trade-offs
Node 26 local no equivale al baseline de CI; verificar ambas versiones antes del deploy. No usar conexión de producción para setup.
