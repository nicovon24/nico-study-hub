# Roadmap y tareas
Estado: MVP y capacidades de aprendizaje entregados en producción.

## Fase 0
- [x] Inspeccionar repo, herramientas y metadatos GitHub/Vercel/Neon.
- [x] Inventario estático HTML y deduplicación CLF; revisar índice Notion y muestras representativas.
- [x] PRD, arquitectura, datos, testing, instrucciones.
- [x] Mantener repo público según decisión aprobada; confirmar acceso a configuración Git de Vercel; verificar DATABASE_URL por metadatos sin revelar valor. Conectar repo al proyecto existente si falta.
- [x] Alcance MVP aprobado; catálogo legado revisado. Historial agregado anterior diferido por no reconstruir intentos ficticios.
- [x] Inicializar OpenSpec con skills globales antes del primer cambio funcional.

## Fase 1 — incrementos en orden
Cada etapa: propuesta OpenSpec, escenario/criterio, RED significativo, GREEN, revisión, verificación y cierre.
- [x] 1.1 Scaffold Next App Router/TS/Tailwind, lint, build, Vitest/Playwright, env example y gitignore, CI. Alinear Node y lockfile.
- [x] 1.2 Crear rama Neon dev en proyecto existente; schema Prisma, migración aislada, identidad directa por navegador y pruebas de aislamiento. AC01/10.
- [x] 1.3 Importador reproducible de HTML a JSON (datos, no ejecutar scripts); informe conteos/exclusiones, versiones, modelos y traducciones; banco server-only. AC03/04.
- [x] 1.4 Navegación, dashboard vacío, catálogo tres módulos, claro/oscuro y responsive. AC02.
- [x] 1.5 Motor práctica común: filtros, randomización, preguntas single/multi, navegación, corrección y persistencia. AC04/05/07.
- [x] 1.6 Motor examen: borrador, deadline, recarga, cierre, puntuación y omitidas. AC06/07.
- [x] 1.7 Favoritos/repaso básico, historial, notas, dashboard/analytics métricas y filtros básicos. AC08/09.
- [x] 1.8 Verificar journeys E2E en dev/preview, revisar migración, privacidad, integrar Git Vercel y desplegar a proyecto existente autorizado. AC10.

## Fase 2
- [x] Filtros analytics por intervalo, módulo, track y modo, gráficos Recharts y muestras insuficientes.
- [x] Debilidades/fortalezas, recurrentes, evolución, racha y recomendaciones determinísticas con explicación.
- [x] Repetición espaciada y pendientes/no practicadas.
- [x] PDF vía impresión, mapas CLF, ponderación de simulacros, diversidad SAA y flags de examen.
- Diferido (opcional, fuera del MVP): importación legacy: revisar formato real, consentimiento, distinguir agregados de intentos reales.

## Fase 3
- [x] Mapear cobertura 80 preguntas vs taxonomía Notion; revisar fuentes y ampliar áreas faltantes.
- [x] Diagramas SVG, snippets estáticos, System Design y FDE con casos prácticos; seguridad exclusivamente defensiva.
## Fase 4
- [x] Diseño de extensión futura: [AI_INTERVIEW_COACH.md](AI_INTERVIEW_COACH.md). Audio/IA no implementados por alcance del MVP.

## Dependencias abiertas
Proyecto Vercel existente vinculado a GitHub. Migraciones probadas en development y aplicadas a production vacío. Catálogos privados sincronizados. Código publicado en main (implementación 64b891a), GitHub Actions verde, Vercel producción READY dpl_AFFwRCHPLJnE3zghRWn2p4pNDfnF. Smoke público en https://nico-study-hub.vercel.app: raíz → Dashboard sin login, AWS/Claude/Interviews/History/Analytics cargan, navegación móvil sin overflow. Catálogo producción: 3150 AWS, 120 Claude, 80 interviews, 15 mapas; 25 originales en Git. Tests locales: Vitest 7/7, Playwright 6/6 sobre development; CI sin secretos omite integraciones DB. OpenSpec archivado y specs consolidadas.

## Actualización de interfaz
- [x] Pantalla de preguntas compacta, iconos accesibles, navegación plegable y fullscreen.
- [x] Examen: tarjetas de respuestas, pie fijo con progreso y avance/omisión; corrección al finalizar.
- [x] Claude visible como In progress, sin iniciar nuevas sesiones; datos existentes conservados.

## Claude Foundations

- [x] Revisar el banco compartido de 120 preguntas en Neon development contra las guías actuales de CCDV-F y CCAR-F; cobertura y brechas en [CLAUDE_FOUNDATIONS_AUDIT.md](CLAUDE_FOUNDATIONS_AUDIT.md).
- [x] Habilitar práctica y repaso para ambos perfiles con conteos reales; mantener el modo examen bloqueado hasta ampliar y validar el banco.
- [x] Añadir Associate Foundations con 30 preguntas originales distribuidas entre los seis dominios de la guía CCAO-F actual; práctica y repaso sin simulacro.
- [ ] Llevar Associate, Developer y Architect a 100 preguntas disponibles cada uno, preservando el artefacto privado y el historial.
