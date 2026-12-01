# Estrategia de pruebas
## Enfoque
Vitest para lógica pura y pruebas de integración; Playwright para flujos reales. TDD por incremento: criterio observable, prueba que falla por causa prevista, implementación mínima, regresión y revisión. Fixtures sintéticas claramente diferenciadas de datos personales. No usar producción para tests.

| AC | Evidencia |
|---|---|
| 01 | integración: acceso directo, cookie persistente, dos contextos independientes y sesión de otro navegador no visible |
| 02 | Playwright escritorio 1440 y móvil 390; navegación seis rutas, teclado, focus visible, contraste y tema persistente |
| 03 | parser/validator: conteos por origen y perfil, duplicados, IDs/versiones estables, alternativas correctas existentes, variantes y campos opcionales; comparar dos importaciones deterministas |
| 04 | unit filtros combinados, idiomas disponibles, dificultad null, pool vacío, límites, seed controlada sin sesgo de posición o repetición |
| 05 | unit single/multi, conjunto exacto, IDs desconocidos y duplicados rechazados; e2e explicación solo después de confirmar y navegación |
| 06 | integración deadline con reloj controlado, borradores y expiración, omisión, doble finish, respuesta tardía rechazada; e2e reload/resume y revisión final |
| 07 | integración Neon dev/Prisma: transacción, reintento idempotente/concurrente, misma pregunta otra sesión conserva historial, cliente no puede imponer score |
| 08 | integración/E2E favoritos, quitar favorito, selección incorrectas por usuario, ningún resultado vacío |
| 09 | fixture dos sesiones con IDs repetidos, correctas, errores y omitidas: conteos, distintas, precisión, promedio y tiempo esperados a mano; historial notas y filtros; DB vacía sin datos ficticios |
| 10 | migración de base vacía y upgrade en rama dev, prisma validate/generate, npm lint/typecheck/test/build, escaneo de secretos, smoke despliegue sin login, sin respuestas en DTO de examen ni env en bundle |

## Pruebas fase 2
Racha UTC vs zona, límites de período, filtros combinados, denominador cero, muestras insuficientes, empate determinista, vencimientos espaciados y reset por error; export PDF respeta privacidad y muestra números reales.
## Gates
- Scripts reproducibles documentados: npm ci, npm run lint, npm run typecheck, npm run test, npm run build, npm run test:e2e (propuestos).
- Navegador: usar skill playwright-cli y comando por defecto; Playwright test runner para regresión versionada. Verificar flujos completos, no solo render.
- Migraciones: revisar SQL generado, probar aislamiento en rama dev, comprobar destino sin imprimir conexión; no migraciones destructivas sin aprobación/backup probado.
- Antes de cerrar: revisar diff real y criterios; registrar comandos, resultados y limitaciones. CI con secretos aislados de dev y sin acceso de PR no confiables a producción.
