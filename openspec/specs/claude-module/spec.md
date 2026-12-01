# claude-module Specification

## Purpose

Comunicar que Claude está en desarrollo sin eliminar su contenido.

## Requirements

### Requirement: Estado In progress
La sección Claude SHALL mostrar In progress sin selector de preguntas ni inicio de sesión de estudio; dashboard y navegación indicarán el estado.
#### Scenario: Visita a Claude
- **WHEN** se abre Claude desde el menú o su URL
- **THEN** se ve la portada en desarrollo y no hay formulario de configuración.
#### Scenario: Otros módulos
- **WHEN** se abre AWS o Interviews
- **THEN** conservan sus controles; el historial existente no se elimina.
