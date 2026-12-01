# Tasks

## 1. Implementación
- [x] 1.1 Registrar screenshots baseline de sesión normal/escritorio y móvil; definir medida de pregunta corta.
- [x] 1.2 Crear barra compacta y controles icon-only con SVG, accesibilidad y estados; conservar intents y acciones existentes.
- [x] 1.3 Compactar tarjeta/opciones/feedback y sustituir grilla permanente por paleta plegable.
- [x] 1.4 Implementar enfoque de sesión y Fullscreen API con salida, fallback y restauración del layout.
- [x] 1.5 Ajustar pruebas E2E por nombre accesible; agregar regresiones de favorito, flags, borrador y navegación/fullscreen.

## 2. Verificación
- [x] 2.1 Playwright: 1440x900, 1366x768, 390x844, claro/oscuro; sin scroll general en fixture corta; contenido largo accesible, controles fijos y paleta plegable.
- [x] 2.2 Verificar fullscreen nativo cuando disponible, fallback, Escape y cambio de pregunta; sin perder timer, selección o borrador.
- [x] 2.3 Ejecutar lint, typecheck, Vitest, build y Playwright afectados; revisar diff contra spec. No modificar DB ni publicar sin autorización.

## Evidencia de verificación
- Baseline Playwright CLI: sesión de práctica, 1366×768 y 390×844; el móvil tenía 1439px de alto para 844px de viewport. Capturas locales excluidas de Git.
- Fullscreen nativo Chromium: mismo enunciado a 1366×768, documento 768px y contenido 611/611px; sin scroll. Fallback en pruebas: 1366×768, 1440×900 y 390×844; viewport 390×340 verifica scroll interno y controles visibles.
- Playwright 7/7 sobre build Next y Neon development: favoritos/repaso, práctica, notas, examen, autosave, bandera, paleta, persistencia de foco al cambiar de índice, salida, Escape en fallback, tema y navegación responsive. El primer intento en dev tuvo recompilaciones repetidas; ejecución sobre build verificada.
- ESLint, TypeScript, Vitest 7/7, build y validación OpenSpec aprobados. Sin cambios en motor, esquema o producción; no push/deploy.

## Refinamiento posterior
- [x] Aplicar jerarquía visual y acciones de examen solamente; mantener práctica/repaso intactos.
- [x] Build, lint y typecheck; regresiones examen/enfoque 2/2. Playwright CLI: oscuro a 1366×768 sin scroll (609/609px contenido), móvil 390×844 sin overflow, footer visible. Servidor local en build estable.
