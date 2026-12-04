# Proposal

## Why
El tablero horizontal y el catálogo inferior compiten por altura, y las relaciones complejas pueden cruzarse o quedar poco claras. Las confirmaciones nativas interrumpen el estudio y las notificaciones actuales no tienen un patrón visual consistente.

## What Changes
- Tablero vertical (flujo principal de arriba hacia abajo), con 2D Mapa como vista inicial y 3D opcional, conexiones direccionales, zonas y agrupaciones legibles.
- Catálogo de cartas compactas a la derecha en escritorio/tablet horizontal; bandeja inferior desplazable en pantallas estrechas.
- Cabecera unificada compacta, herramientas secundarias en menú y modo Zen reversible para maximizar el tablero en laptops.
- Notificaciones con SweetAlert2, tema claro/oscuro, confirmaciones accesibles y feedback educativo de Red separado.
- Probar primero tres misiones representativas, luego aplicar el layout a las 120 misiones y tutorial; verificar todos los grafos y exportaciones.
- Mantener favoritos, progreso, simulación determinista, IDs, validaciones y sincronización sin cambios.

## Capabilities
### New Capabilities
- `study-notifications`: toasts y confirmaciones consistentes en el estudio y laboratorio.
### Modified Capabilities
- `red-bird-lab`: presentación vertical, catálogo lateral responsive, relaciones y exportación coherentes con el tablero.

## Impact
HTML/CSS/JS del laboratorio, preparación de assets y exportación; un componente cliente para confirmar finalización de examen. Una dependencia npm (SweetAlert2, versión exacta verificada al implementar). Sin migraciones, cambios de API, nuevos servicios ni despliegue automático.
