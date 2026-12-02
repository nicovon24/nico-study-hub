## Context
El laboratorio HTML existente tiene motor puro, planos preconectados y Three.js. El progreso solo vive en memoria. El UI revela categoría, rol y compatibilidad.
## Decisions
- Mantener los cuatro escenarios y el motor actual. En desafíos se ocultan las pistas visuales, no se habilitan conexiones o colocaciones inválidas.
- Persistencia localStorage versionada; restaurar nodos válidos y recalcular enlaces/resultados; no almacenar datos en servidores.
- Tablero y mano ocupan el viewport. Panel lateral contextual. Referencias conceptuales: SimuLearn (caso, construir, validar), Card Clash (cartas), Cloud Quest (3D).
- Pistas explícitas: concepto y luego servicio recomendado. Red y Learn/Interview conservan identidad original.
## Risks
Datos de almacenamiento inválidos se descartan de forma segura. Controles con nombre accesible, contraste y foco; sin reducir la legibilidad para caber a cualquier costo.
