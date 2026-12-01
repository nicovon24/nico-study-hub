# Nico Study Hub — instrucciones del repositorio

Lee docs/PRD.md, ARCHITECTURE.md, DATA_MODEL.md, TASKS.md y TESTING_STRATEGY.md según alcance. El PRD define visión; OpenSpec define cambios observables y criterios una vez inicializado. Propuesta inicial aprobada; respetar alcance de cada incremento.

- KISS/YAGNI; Next.js App Router, TypeScript, Tailwind, Prisma obligatorio con Neon existente, Vercel y GitHub existentes. No Drizzle ni infraestructura duplicada.
- Usar software-workflow para funcionalidades completas; OpenSpec como SDD, inicializar antes del primer cambio funcional. Planificación: explore/propose; implementación: apply; verificar con verify-change más pruebas reales. No expandir el alcance.
- Por unidad: spec → aceptación → RED cuando aporte señal → GREEN → verificación → revisión. Cambios pequeños; actualizar tareas solo con evidencia. No crear abstracciones sin necesidad.
- Vitest, Playwright; browser testing con skill playwright-cli y comando correspondiente. Revisar diff y ejecutar gates del área afectada. Revisión UI con web-design-guidelines cuando corresponda.
- Catálogo JSON server-only, IDs/versiones estables; validar opciones, fuentes, deduplicación, traducción semántica. No ejecutar código legacy ni usar preguntas inexistentes como reales.
- Identidad de navegador y ownership en toda lectura/mutación; corrección y score exclusivamente servidor, intentos append-only e idempotencia. Datos reales, estados vacíos honestos.
- Nunca commitear .env, tokens, URL de conexión, datos personales, exportaciones, bancos privados o notas de Notion. Mantener repositorio público por decisión del propietario; excluir material privado y publicar solo contenido previamente revisado y autorizado. No copiar archivos legacy al git sin revisar permisos. No desplegar/push sin autorización de alcance.
- Rama dev Neon del proyecto existente para tests/migraciones; producción únicamente migraciones Prisma revisadas después de probar. No reset/db push en prod. No exponer DATABASE_URL al navegador.
- No añadir IA, audio o infraestructura de fases futuras al MVP. No delegación/worktrees salvo necesidad y reglas aplicables.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
