# Proposal

## Why

El módulo Claude conserva preguntas privadas pero no permite estudiarlas. La revisión contra las guías actuales muestra cobertura temática suficiente para práctica, aunque todavía no para simular fielmente los exámenes oficiales.

## What Changes

- Habilitar práctica y repaso para Developer Foundations y Architect Foundations con el banco existente y sus IDs de perfil actuales.
- Mostrar el alcance real del banco, enlaces a las guías vigentes y una advertencia clara de que no es un simulacro oficial.
- Impedir el modo examen de Claude tanto en la interfaz como en el servidor.
- Documentar cobertura y brechas por dominio sin copiar preguntas privadas al repositorio público.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `claude-module`: reemplazar el bloqueo total por práctica y repaso con comunicación honesta de la cobertura.

## Impact

Ruta `/claude`, configuración de sesión, validación del inicio, dashboard, documentación de cobertura y pruebas acotadas. Sin migraciones ni cambios al banco privado o a producción.
