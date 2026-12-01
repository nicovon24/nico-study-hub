# personal-access Specification

## Purpose

Permitir acceso directo sin login y aislar registros por navegador.

## Requirements

### Requirement: Acceso directo
El sistema SHALL abrir el dashboard sin contraseña ni registro y asignar una identidad aleatoria persistente por navegador.
#### Scenario: Visita inicial
- **WHEN** un navegador nuevo visita la raíz
- **THEN** llega al dashboard sin formulario de login y recibe una cookie HttpOnly, SameSite Lax y Secure en HTTPS.
#### Scenario: Aislamiento
- **WHEN** otro navegador visita la aplicación
- **THEN** recibe su propia identidad y no comparte el historial del primero.

### Requirement: Persistencia
El sistema SHALL almacenar entidades de estudio con integridad referencial.
#### Scenario: Intentos de sesiones distintas
- **WHEN** se registra una misma pregunta en dos sesiones
- **THEN** existen dos intentos independientes.
