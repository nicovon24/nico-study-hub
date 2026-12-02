# V.04 — revisión previa y criterios
Base: main; prototipo completo no rastreado, sin diff de commits. Dos revisiones independientes de las fuentes de trabajo (estándares y alcance).

## Estándares
- P1 index.html:82–112: reconstrucción del DOM pierde foco y mezcla selección, conexión y reemplazo. Separar acciones y restaurar foco.
- P1 slots.js:7–9: compatibilidad solo por presupuesto; los nombres de slots no se cumplen.
- P1 index.html:76–78,115: evaluación de rutas y fallos demasiado permisiva.
- P2 index.html:99: clicar mundo activo destruye partida; tests no cubren evaluación ni tutorial confirmado.
- P2 HTML combina motor y render; extraer reglas comprobables. El motor final TypeScript, Prisma y Next quedan pendientes; no migraciones ni publicación.

## Especificación
- P1 tutorial avanza automáticamente; Next aparece únicamente en resultado final.
- P1 reemplazo implícito de servicios con enlace heredado; destinos confusos.
- P1 AWS puede aceptar EC2 encadenadas y perder RDS al fallar la primera.
- P2 System Design acepta una API con cache y otra sin cache; Claude acepta una ruta directa al tool que evita aprobación.
- P2 desconectar de forma accidental al pulsar dos veces, estados sin feedback.

## Aceptación V.04
Siguiente explícito tras cada hito del tutorial, no se salta ni retrocede accidentalmente. Construir por clic o arrastre en slots compatibles; rechazar con motivo cambios inválidos. Reemplazo y eliminación confirmados por controles visibles; conexión dirigida explícita, con desconexión separada y validación por rol. Presupuesto respetado. Evaluación de AWS basada en supervivencia y acceso a persistencia, misma API con DB+cache, flujo AI protegido desde entrada; tests negativos y positivos. Mantener Learn/Interview, movilidad, tema, Red y estética original. Inspiración de aprendizaje: https://aws.amazon.com/training/digital/immersive-learning/ (secuencia problema, práctica guiada y reto). No copiar interfaces ni usar AWS real.

## Resultado
- Motor puro en slots.js, controlador en game.js, escena en world3d.js. Se corrigieron las causas anteriores y añadieron cinco pruebas, incluidas las tres arquitecturas falsamente aprobadas.
- Playwright comprobó paso bloqueado hasta cumplir objetivo, Next explícito, arrastre, rechazo de casillero, confirmación de reemplazo, enlaces, los tres desafíos y estado conservado. WebGL disponible, cámara y mapa operativos. Mobile 390 sin overflow horizontal. Lint/typecheck verdes.
- Limitación consciente: HTML aislado experimental, partida en memoria, modelo de Red vectorial, métricas abstractas y no hay todavía persistencia ni motor de producción.
