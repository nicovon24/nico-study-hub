# Design

## Context

El catálogo Claude privado está en Neon y conserva IDs compartidos entre `developer` y `architect`. La ruta `/claude` hoy devuelve una portada sin leer el banco. El motor común ya soporta práctica y repaso.

## Goals / Non-Goals

**Goals:** activar el motor existente para Claude, con controles honestos y un informe de cobertura verificable.

**Non-Goals:** alterar las 120 preguntas privadas, producir preguntas nuevas, afirmar equivalencia con exámenes oficiales o publicar a producción.

## Decisions

- Conservar IDs de perfil y preguntas para no romper historial ni deduplicación.
- Restringir `EXAM` para Claude en el selector y en `startSession`, porque un formulario manipulado no debe saltar la restricción visual.
- Presentar conteos calculados del catálogo en cada entorno, sin incrustar datos privados en Git.
- Mantener un informe de auditoría versionado con conteos agregados, ejemplos de IDs y brechas, junto a las URL y versiones oficiales.

## Risks / Trade-offs

- Una etiqueta de dominio no prueba dominio de cada objetivo → el informe distingue cobertura temática de profundidad y formato.
- El checkout local no tiene `.env` ni `questions/` → la ruta debe mostrar un estado vacío honesto sin conexión; la revisión del banco se hizo con consultas de solo lectura y el recorrido real con una conexión temporal a Neon development, sin guardar credenciales en archivos.
