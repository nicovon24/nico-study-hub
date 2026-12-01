# Nico Study Hub — PRD
Estado: propuesta para aprobación · 2026-12-01

## Objetivo
Una aplicación web personal que unifica bancos de certificaciones y entrevistas, conserva intentos históricos y orienta el repaso diario con datos reales. Éxito MVP: iniciar una sesión en cualquiera de los tres módulos, responder, obtener corrección adecuada al modo y recuperar resultados tras cerrar sesión o cambiar de dispositivo.

## Alcance funcional
- Dashboard, AWS, Claude, Interviews, History, Analytics; navegación responsive, tema claro/oscuro persistente, estados vacíos y accesibilidad de teclado.
- AWS: CLF-C02, AIF-C01, SAA-C03. Claude: Developer Foundations y Architect Foundations (nombres de perfiles de origen, no afirmación de acreditación oficial). Interviews: perfiles General, Backend, Full Stack, AI/FDE; taxonomía basada en fuentes.
- Motor común: tema/subtema, dificultad, idioma disponible, cantidad, aleatorización sin repetición, opciones mezcladas, respuesta única/múltiple, navegación, favoritos, explicación y referencias.
- Práctica: entrega por pregunta, feedback inmediato, respuesta confirmada inmutable.
- Examen: borradores editables, temporizador persistente, corrección al finalizar/expirar, omitidas visibles, resultado y revisión.
- Repaso MVP: incorrectas y favoritas; pendientes/no practicadas y temas débiles con recomendaciones y repetición espaciada en fase 2.
- Diagramas, código y escenarios: texto/código estático y escenarios existentes; visor de mapas SVG y exportación PDF (vista imprimible) en siguiente incremento.
- History: sesiones completas y abandonadas, intentos y notas; filtros módulo, modalidad, período. Analytics inicial: respondidas, únicas, aciertos, score, tiempo y sesiones; sin simulación de datos.
- Acceso directo sin login, sin registro público; historial privado por usuario.

## Inventario observado (lectura estática, sin ejecutar HTML)
| Fuente | Preguntas | Observaciones |
|---|---:|---|
| AWS_Practice_Cloud_AI_SAA.html | 3000 | 1000 CLF v4.1, 1000 AIF v1.0, 1000 SAA v1.0, inglés; 934/66, 900/100 y 800/200 únicas/múltiples respectivamente |
| AWS_Practice (1).html | 1000 | banco inglés CLF idéntico al consolidado; no duplicar |
| AWS_Practice.html | 150 | CLF español v2.0; todos los IDs coinciden con CLF inglés; cotejar versiones/semántica antes de asociar traducciones |
| Claude_Practice_Developer_Architect.html | 120 | 120 Developer, 92 también Architect; un banco compartido, etiquetas de dominio diferentes |
| Interview_Prep_Nico.html | 80 | 45 medium, 35 hard, 18 temas; respuesta modelo, distractores, fuentes y prioridad |
Total base: 3200 registros distintos por origen (sin contar traducciones ni perfiles compartidos). Cada banco AWS declara 1000 IDs únicos y status reviewed; esto no sustituye revisión técnica independiente.

AWS: distribución por dominio, muestreo balanceado y diversidad por escenario SAA; 15 mapas de repaso CLF, impresión, temporizador, navegación, borradores y selección múltiple. Claude: selección por perfil/tema, ponderación, errores, guardado/reanudación local, flags, temporizador, historial y descarga JSON. Interviews: roles/temas/subtemas/dificultad, elección múltiple generada desde respuesta modelo + distractores, práctica oral/escrita autoevaluada, marcadores e historial agregado local.
Migrar primero datos y flujos de preguntas objetivas; conservar mapas, ponderación por dominio, flags de examen y exportación como incremento posterior. No migrar automáticamente localStorage: AWS solo tema; Claude tiene sesiones/historial; Interviews guarda agregados por pregunta, no cada intento. Nunca reconstruir intentos inexistentes; importación explícita validada posterior si se requiere.

## Referencias Notion revisadas
Se consultó el índice Interviews dentro de Interview Preparation, el material JavaScript & TypeScript, AI Engineering y FDE Case Studies & Interview Practice. El roadmap prioriza fundamentos backend y arquitectura; artículos de JS/TS incluyen event loop, CPU/I/O y tipos; AI incluye LLM, RAG, tool use y evaluaciones; FDE incluye clarificación, trade-offs, validación y rollout.
Mapa para ampliar: JS/TS, Node/Nest, React/Next, backend, SQL/Postgres/Mongo, eventos/mensajería, arquitectura, sistemas distribuidos, system design/IoT, APIs, cache, performance/observabilidad, pruebas/debugging, AWS/cloud, Docker/Kubernetes/Terraform/CI-CD, AI/RAG/evals/MCP/frameworks LangChain/LangGraph/CrewAI, FDE, seguridad defensiva, behavioral e inglés.
No se revisaron todos los subartículos ni se completó auditoría de cobertura: no asumir que los 80 ítems abarcan cada subtema. Notion seguirá siendo referencia de estudio; no copiar notas privadas ni publicar enlaces privados sin autorización. Contenido propio/reutilizable solamente.

## Fases
1. MVP: infraestructura segura, seis rutas, bancos objetivos de los tres módulos, práctica/examen, favoritos, repaso básico, persistencia, dashboard e historial/analytics inicial.
2. Learning Analytics: gráficos Recharts, filtros completos, evolución, resultados tema/subtema/certificación, errores recurrentes, fortalezas/debilidades, recomendación diaria y repaso espaciado, PDF y mapas.
3. Advanced Questions: cobertura de lagunas de entrevistas desde Notion, snippets y diagramas técnicos, casos System Design/FDE.
4. AI Interview Coach: redacción/audio/transcripción/evaluación/rúbricas, comparación histórica y comunicación inglesa. Precisión, claridad, estructura, justificación, ejemplos, trade-offs e inglés; sin IA en MVP ni servicios adicionales ahora.

## Criterios de aceptación MVP
- AC01: la raíz abre dashboard sin login; cada navegador tiene identidad persistente aislada; otros navegadores no leen/escriben historial ajeno.
- AC02: seis rutas navegables en 390px y escritorio; tema persiste, sin scroll horizontal accidental.
- AC03: los 3200 registros base se contabilizan en informe de importación, cualquier exclusión justificada; IDs y versiones preservados; cada opción correcta existe. No duplicar CLF ni Claude.
- AC04: filtros combinados devuelven solo elegibles; cero resultados explica cómo cambiar filtros; cantidad no supera pool, idioma/dificultad desconocidos no inventados.
- AC05: práctica devuelve explicación solo al confirmar; sets exactos para multi; opciones ordenadas al azar sin alterar identidad ni resultado.
- AC06: examen no revela soluciones antes de finalizar; puede cambiar borrador, recargar y continuar; vence según fecha servidor; omitidas puntúan cero.
- AC07: guardar cada intento confirmado una sola vez por pregunta/sesión aun con reintento HTTP; repetir en nueva sesión crea otro intento.
- AC08: favoritos persistentes; repaso incorrectas/favoritas selecciona únicamente elementos elegibles del usuario.
- AC09: historial, notas y dashboard se recuperan en nueva sesión; con base vacía se ve estado vacío real; con datos de prueba coinciden las métricas calculadas a mano.
- AC10: migraciones Prisma probadas en desarrollo Neon, tests y build verdes; ausencia de secretos y archivos fuente de bancos privados en Git público; el sitio sirve preguntas de estudio y mantiene historial aislado por navegador.

## Inventario final
3.200 IDs legados (3.350 variantes), 45 sin distractores conservados como tarjetas; 25 preguntas originales adicionales. Total 3.225 IDs, 3.180 preguntas objetivas y 45 tarjetas. Las 150 variantes ES son históricas. Incluye 15 mapas, snippets y diagramas. El acceso directo por navegador reemplaza el login a pedido del propietario.
