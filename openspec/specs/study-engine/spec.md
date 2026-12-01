# study-engine Specification

## Purpose

Unificar sesiones de estudio objetivas con selección y corrección server-side.

## Requirements

### Requirement: Catálogo y sesiones
El motor SHALL filtrar por módulo, track, tema, dificultad, idioma y cantidad; preservar IDs, versiones y orden de sesión.
#### Scenario: Selección válida
- **WHEN** se inicia una sesión con filtros válidos
- **THEN** se seleccionan preguntas únicas elegibles y se conserva el orden.

### Requirement: Práctica y examen
El motor SHALL corregir conjuntos exactos en servidor y no mostrar soluciones de examen antes del cierre.
#### Scenario: Confirmación práctica
- **WHEN** se confirma una respuesta válida
- **THEN** se almacena un intento independiente y se muestra explicación.
#### Scenario: Examen finalizado
- **WHEN** se finaliza el examen o vence el deadline
- **THEN** se corrigen borradores y omitidas, y se muestra revisión.

### Requirement: Historial y repaso
El sistema SHALL mostrar historial privado, favoritos, notas, errores y métricas reales.
#### Scenario: Sesiones repetidas
- **WHEN** se practica una pregunta en sesiones independientes
- **THEN** se conservan ambos intentos y se actualizan estadísticas.
