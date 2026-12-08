# Modelo de datos — diseño Prisma
Estado: schema y migraciones aplicados en development y production.

## Entidades
| Entidad | Campos principales | Restricciones |
|---|---|---|
| User | id UUID, provider, providerSubject, timezone (IANA), createdAt | unique(provider, providerSubject) |
| StudySession | id, userId, module, trackId, mode PRACTICE/EXAM/REVIEW, status ACTIVE/COMPLETED/ABANDONED, filters JSON, items JSON (orden, id/version/locale, orden opciones, borrador, tiempo activo, anotaciones opcionales: rangos de texto e IDs de opciones tachadas), startedAt, deadlineAt?, endedAt?, activeSeconds | FK User; index(userId, startedAt); máximo una pregunta por ID en sesión |
| QuestionAttempt | id, userId, sessionId, questionId, questionVersion, locale, module, trackId, topic, subtopic?, difficulty?, type, selectedOptionIds JSON, outcome CORRECT/INCORRECT/SKIPPED, score Int 0/1, responseSeconds, answeredAt, feedback, personalNotes?, snapshot JSON | FK User/Session; unique(sessionId, questionId); indexes(userId, answeredAt), (userId, questionId), (userId, module, topic) |
| QuestionProgress | userId, questionId, attempts, incorrectCount, consecutiveCorrect, lastOutcome, lastAttemptAt, nextReviewAt? | PK(userId, questionId), index(userId,nextReviewAt); proyección histórica, no consultada ni actualizada; progreso efectivo derivado de intentos de sesiones completadas |
| Bookmark | userId, questionId, createdAt | PK(userId,questionId) |

Todos los timestamps UTC; zona usuario para rachas y fechas locales. FK sesión/usuario consistente (validación transaccional; considerar FK compuesta). No borrar intentos por actualización de banco. Solo el usuario puede eliminar explícitamente una sesión abandonada y sus intentos asociados. Notas editables separadas del resultado inmutable. Límites de longitud JSON/texto y tiempos no negativos. Sin tabla adicional para audio/evaluaciones hasta fase 4.

## Catálogo normalizado
Cada registro: id namespace estable (por ejemplo aws:clf-001), version, sourceVersion, module, tracks (perfil + dominio), topic, subtopic opcional, difficulty nullable, type single/multiple, localeVariants (text, options [{id,text}], explanation), correctOptionIds, sources, reviewedAt, concept/scenarioGroup opcionales. Opcional: codeSnippet (language,text), diagramRef con alt text. Respuesta objetiva discriminada de futura modalidad abierta; no modelar audio aún.
Claude conserva ID compartido y dominios por perfil. Para Interviews asignar IDs estables a respuesta modelo y distractores, confirmar distractores únicos. AWS preserva IDs de origen, dominios, pesos y grupos de escenarios. Dificultad desconocida se muestra como no clasificada. No atribuir traducción sin comprobar equivalencia semántica y opciones; conservar variante histórica si difiere. Cambios semánticos incrementan versión, no reutilizar IDs retirados.
Snapshot de intento incluye texto, opciones, correctas, explicación y fuentes de versión exacta, solo accesible tras corrección. Mantener versiones activas hasta cerrar sesiones iniciadas.

## Cálculo
- Las estadísticas y el repaso se basan exclusivamente en sesiones COMPLETED. Las activas y abandonadas siguen visibles en History, sin contribuir a métricas.
- Preguntas respondidas = count CORRECT + INCORRECT; únicas = distinct questionId respondidas.
- Exactitud = correctas/respondidas (sin datos: null); score de sesión = correctas/total incluyendo omitidas en examen; promedio de sesiones finalizadas no ponderado, identificado aparte de exactitud.
- Tiempo = suma activeSeconds de sesiones completadas (excluir pausas; no sumar intentos otra vez); timer de examen usa deadline absoluto. Registrar tiempo de respuesta acotado y no tratarlo como métrica de seguridad.
- Racha = días locales consecutivos con >=1 respuesta confirmada, desde hoy o ayer; evolución por día, filtros track/mode/fecha aplicados antes de agregación.
- Debilidades fase 2: >=3 respuestas por tema, exactitud <70%; fortalezas >=80%; muestras pequeñas etiquetadas insuficientes. Recurrente >=2 incorrectas por ID.
- Repetición espaciada fase 2: error -> siguiente día, aciertos consecutivos -> 1,3,7,14,30 días; reset al fallar. Prioridad determinística: error vencido, otro vencido, error recurrente, tema débil, no practicada, empate ID; explicar razón. Omitidas no cambian dominio/progreso.

## Catálogo y acceso directo
CatalogArtifact(key,digest,data,createdAt) replica versiones privadas del JSON para despliegue desde Git público; PK compuesta key/digest. Hash de cookie aleatoria como providerSubject de User, provider browser; ningún identificador personal se acepta desde formularios. Las preguntas abiertas sin distractores son tarjetas y no generan puntuación objetiva.
