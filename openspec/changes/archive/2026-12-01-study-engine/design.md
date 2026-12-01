## Context
Prisma y acceso personal verificados. Catálogos de origen no se publican por defecto.
## Goals / Non-Goals
Motor objetivo y repaso de tarjetas sin evaluación ficticia. Sin IA.
## Decisions
Catálogo JSON local versionado por ID y versión; validar y conservar idioma histórico. Sesión con snapshots privados y orden fijo, transacciones serializables, puntuación servidor. UI recibe solo pregunta actual y feedback cuando aplica. Temporizador absoluto para examen. Dashboard y analytics derivan de intentos.
## Risks / Trade-offs
45 preguntas de entrevista no tienen distractores; tarjetas separadas. Contenido privado requiere empaquetado autorizado para deploy; no subirlo por Git público.
