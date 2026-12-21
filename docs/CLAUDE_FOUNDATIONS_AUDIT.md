# Claude Foundations: auditoría del banco y plan de estudio

**Corte:** 20 de diciembre de 2026. Banco técnico `claude` en Neon **development**, digest `16a07dd0ea753a1a91431c8fc3f95b2ebc5bee9cf81f7585f28d4f1bdd8f70f4`. Consultas de solo lectura; no se copiaron esas preguntas al repositorio. El banco Associate original está versionado en `content/`.

## Fuentes de examen

- [Claude Certified Developer – Foundations, CCDV-F, guía v1.1 efectiva el 7 de diciembre de 2026](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf).
- [Claude Certified Architect – Foundations, CCAR-F, guía v1.1 efectiva en noviembre de 2026](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf).
- [Claude Certified Associate – Foundations, CCAO-F, guía v1.1 efectiva el 7 de diciembre de 2026](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf).

Los nombres y porcentajes provienen de las guías. Los conteos indican **etiquetas de dominio del banco**, no verificación de todos los objetivos ni equivalencia con el examen. El banco es material propio de práctica: las guías no autorizan presentar estas preguntas como ítems oficiales.

## Salud del catálogo

El banco técnico tiene 120 IDs únicos en inglés, 120 etiquetados para Developer y 92 también para Architect. Las 120 preguntas tienen al menos dos opciones, respuesta válida, explicación y URL de fuente; se detectaron 0 IDs duplicados y 0 estructuras inválidas. Siete son de respuesta múltiple. No hay snippets de código ni grupos de escenarios. Los enunciados promedian 105 caracteres y ninguno supera 169. Esto limita su capacidad de entrenar el análisis de código, trazas y casos extensos que describen las guías.

## Associate Foundations

Se agregaron **30 preguntas originales** y exclusivas de Associate (CCAO-F), en inglés, con cinco o seis preguntas por dominio salvo Task Definition (cuatro). Son casos de práctica redactados para este proyecto; no se copiaron preguntas oficiales. El examen actual tiene 70 ítems, incluidos 10 no puntuados, y evalúa juicio en escenarios de trabajo: este lote inicial no pretende reproducirlo.

| Dominio de la guía | Peso oficial | Preguntas iniciales |
|---|---:|---:|
| Task Definition and Prompting | 15% | 4 |
| Output Evaluation and Quality Control | 20% | 6 |
| Capability, Model, and Context Selection | 15% | 5 |
| Workflow Design and Integration | 18% | 5 |
| Configuration and Knowledge Management | 15% | 5 |
| Responsible Use, Data Protection, and Governance | 17% | 5 |

**Siguiente revisión editorial:** ampliar el banco con más escenarios de varias preguntas y más ítems de respuesta múltiple; revisar exactitud y actualidad de cada explicación con documentación de producto además de la guía de objetivos. El modo examen permanece bloqueado.

## Developer Foundations

| Dominio de la guía | Peso oficial | Preguntas etiquetadas | Porcentaje del banco |
|---|---:|---:|---:|
| Agents and Workflows | 17% | 18 | 15% |
| Applications and Integration | 20% | 22 | 18,3% |
| Claude Code | 8% | 12 | 10% |
| Eval, Testing, and Debugging | 10% | 12 | 10% |
| Model Selection and Optimization | 12% | 14 | 11,7% |
| Prompt and Context Engineering | 15% | 18 | 15% |
| Security and Safety | 8% | 12 | 10% |
| Tools and MCP | 10% | 12 | 10% |

**Cobertura visible:** selección de workflow/agente y ciclo `stop_reason` (C001–C004), streaming y errores de API (C023–C028), evaluación y grounding (C053–C064, C087–C090), controles de seguridad y MCP (C097–C120).

**Brechas prioritarias:** Agent SDK con definiciones, hooks y elección entre ejecución propia y administrada; ejemplos de Messages API y Files API con código/trazas reales; superficies y configuración de Claude Code (settings, permisos, plugins, reglas, headless); diagnóstico de fallos de integración por clase de error; caché por capas y presupuestos de tokens; construcción de servidor MCP con resources/prompts, transporte y autenticación. Las preguntas actuales ejercitan conceptos cercanos, pero no todos esos objetivos de forma directa.

## Architect Foundations

| Dominio de la guía | Peso oficial | Preguntas etiquetadas | Porcentaje del banco |
|---|---:|---:|---:|
| Agentic Architecture & Orchestration | 27% | 24 | 26,1% |
| Tool Design & MCP Integration | 18% | 15 | 16,3% |
| Claude Code Configuration & Workflows | 20% | 12 | 13,0% |
| Prompt Engineering & Structured Output | 20% | 22 | 23,9% |
| Context Management & Reliability | 15% | 19 | 20,7% |

**Cobertura visible:** agentes y coordinación (C001–C018), interfaz de herramientas (C109–C120), Claude Code básico (C041–C052), extracción y validación (C079–C096).

**Brechas prioritarias:** Claude Code está 7 puntos porcentuales por debajo de su peso oficial. Faltan escenarios compartidos de varias preguntas; la guía especifica 60 ítems agrupados en cuatro escenarios de seis posibles. La práctica actual usa preguntas independientes y breves. Agregar casos originales sobre jerarquía de `CLAUDE.md`, `.claude/rules/`, Skills, `.mcp.json`, CI y plan mode; Agent SDK con `AgentDefinition`, `allowedTools`, hooks y handoffs; errores MCP diferenciados; recuperación de contexto mediante estado persistido y revisión humana calibrada.

## Decisión de producto

Habilitar **práctica y repaso** de ambos perfiles, manteniendo IDs y respuestas existentes. Bloquear **examen/simulacro** para Claude hasta tener un conjunto revisado por objetivo, casos extensos (especialmente en Architect), ejemplos de código y una distribución validada. Un acierto en el banco actual es progreso de estudio, no predicción de aprobación.

## Próximo lote editorial

1. Matriz pregunta → objetivo de guía con revisión manual de exactitud, vigencia de fuente y calidad de distractores. La auditoría actual cubre estructura, etiquetas y lectura de enunciados, no una certificación editorial exhaustiva de las 120 explicaciones.
2. Incorporar preguntas originales para las brechas anteriores con IDs/versiones nuevos; no sobrescribir intentos históricos.
3. Diseñar casos compartidos y evaluar su selección balanceada antes de habilitar simulacros. No copiar contenido de exámenes reales ni material bajo NDA.
