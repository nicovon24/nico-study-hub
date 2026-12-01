# question-focus-ui Specification

## Purpose

Mejorar la legibilidad y densidad de la sesión de estudio con controles iconográficos accesibles y modo enfoque/fullscreen, sin modificar el motor de preguntas.

## Requirements

### Requirement: Controles compactos
La pantalla de sesión SHALL mostrar controles secundarios de anterior, favorito, bandera de examen y guardar/salir mediante iconos sin texto visible; siguiente usa icono en práctica/repaso y un botón de texto Saltar pregunta o Guardar y avanzar en examen. Todos tienen nombres accesibles, tooltips, estados activos y deshabilitados según las reglas existentes.
#### Scenario: Favorito y navegación
- **WHEN** se marca favorito y se navega entre preguntas
- **THEN** la estrella refleja el estado persistido y anterior/siguiente siguen guardando o navegando como antes.
#### Scenario: Teclado y modo examen
- **WHEN** se usan los controles mediante teclado o lector de pantalla en examen
- **THEN** cada icono tiene un nombre claro, la bandera indica si está activa y no se revela ninguna solución ni se pierde el borrador.

### Requirement: Presentación de examen
El modo examen SHALL mostrar mayor jerarquía de enunciado, tarjetas de respuesta amplias y progreso con acciones en pie fijo, respetando el tema de Study Hub. La acción de avance indica Saltar pregunta sin selección y Guardar y avanzar con selección. No se muestra corrección hasta finalizar.
#### Scenario: Avance en examen
- **WHEN** se elige una respuesta o se omite una pregunta
- **THEN** la acción de avance refleja la selección, mantiene los borradores y conserva temporizador, favoritos y navegación.

### Requirement: Pantalla completa y modo enfoque
La sesión SHALL permitir activar o desactivar una vista de enfoque sin sidebar y usar pantalla completa nativa cuando sea posible, con fallback dentro de la ventana.
#### Scenario: Activación, salida y navegación
- **WHEN** se activa el control de pantalla completa y se cambia de pregunta o se sale mediante Escape
- **THEN** la vista responde correctamente al estado del navegador y conserva índice, selección, tiempo y progreso; al abandonar la ruta se restaura el layout normal.
#### Scenario: API no disponible
- **WHEN** pantalla completa nativa no está disponible o se rechaza
- **THEN** se muestra la vista de enfoque usable y se puede volver al layout normal sin error.

### Requirement: Densidad adaptable
La interfaz SHALL mantener pregunta, opciones y controles accesibles sin scroll general en preguntas representativas cortas a 1366x768 y 1440x900 en modo enfoque. El contenido que no cabe MUST permanecer legible y accesible mediante scroll de contenido, sin quedar oculto.
#### Scenario: Pregunta habitual
- **WHEN** se abre una pregunta de cuatro opciones cortas en pantalla completa
- **THEN** el enunciado, las cuatro opciones y controles principales son visibles sin scroll de documento.
#### Scenario: Pregunta extensa
- **WHEN** el contenido incluye texto largo, diagrama o explicación extensa, o el usuario usa móvil o zoom
- **THEN** se puede leer todo y accionar los controles sin recortes ni overflow horizontal no intencional; la paleta numerada se abre cuando se necesita.
