# Design

## Context
Los HTML originales AWS/Claude muestran progreso, temporizador, controles Previous/Next y navegación numerada de sesión; Interviews utiliza estrella de marcado. La versión actual combina un gran encabezado, sidebar de 238px, tarjeta con padding 22px, opciones con padding 15px, controles de texto y grilla siempre visible. Esto ocupa alto y distrae; se conserva la lógica existente.

## Goals / Non-Goals
**Goals:** minimizar cromo visual, mantener legibilidad y acciones a mano, foco de pantalla completa que no reinicia la sesión, accesibilidad y comportamiento consistente entre módulos.
**Non-Goals:** comprimir texto hasta volverlo ilegible, ocultar contenido para forzar que quepa, cambiar datos/score, modos nuevos, rediseñar otras rutas.

## Decisions
- Encabezado de sesión de una línea en escritorio: certificación/perfil, modo, 8/30, progreso delgado y timer; lado derecho estrella (rellena si favorita), bandera (solo examen), expandir/contraer. En móvil admitir una segunda línea compacta.
- Tarjeta central de ancho legible; título sin encabezado redundante gigante, etiquetas de tema y selección discretas. Opciones con padding 10–12px, objetivo táctil >=44px, texto con salto natural, radio/checkbox accesibles. Feedback correcto/incorrecto y explicación visibles en práctica; detalles adicionales y fuente al final, nunca mostrar soluciones durante examen.
- Barra de acciones siempre accesible: chevron izquierdo, confirmación principal de texto breve, chevron derecho, guardar/salir con icono, finalizar con texto breve y confirmación. Mantener nombres accesibles y tooltips para iconos. Guardar estado y resaltado favoritos/flags; sin depender del color. Iconos SVG locales coherentes, sin añadir dependencia salvo necesidad.
- Paleta numerada plegable (panel derecho en escritorio ancho si está abierta, panel inferior/overlay en móvil), con estado actual/respondido/marcado y acceso a todas las preguntas hasta 100. No grilla expandida por defecto si genera scroll.
- Modo enfoque: ocultar sidebar solamente dentro de la sesión, usar contenedor de alto dinámico de viewport y layout header / contenido flexible / footer. Activar por gesto explícito y solicitar Fullscreen API sobre documentElement para preservar el estado durante cambios de índice; manejar fullscreenchange, Escape, fallo/rechazo y salida de ruta. Si API no está disponible, mantener una vista de enfoque que ocupa la ventana. Estado de preferencia durante navegación de la sesión, no forzar fullscreen tras recargar ni entrar a otras rutas.
- Sin scroll de documento cuando una pregunta representativa corta con 4 opciones cabe a 1440x900 y 1366x768 en enfoque. Para enunciados largos, muchas opciones, código, diagramas o zoom, permitir scroll interno del área de contenido sin recorte; barra de controles superior e inferior permanece accesible. En móvil/teclado virtual y pantallas muy bajas priorizar acceso a todo el contenido.
- Mantener action/intents, saveDraft, temporizador, ownership, feedback, persistencia e idempotencia intactos. Usar un control de presentación reusable y una carcasa cliente pequeña sin enviar datos correctos adicionales. Actualizar tests que hoy seleccionan textos visibles a nombres accesibles.
- Abandonar sesión pasa a menú discreto con confirmación, sin ocupar altura permanente.

## Risks / Trade-offs
Fullscreen nativo depende del navegador y gesto; fallback no promete ocultar UI del sistema. Eliminar todo scroll para cualquier pregunta es incompatible con legibilidad, diagramas y accesibilidad; scroll interno es la excepción deliberada. Evitar perder cambios de examen al alternar foco o navegar. Asegurar que botones icon-only siguen identificables por teclado y lectores de pantalla.

### Refinamiento exclusivo del modo examen
El propietario pidió una experiencia de examen inspirada en plataformas de cursos. Se conserva identidad visual Study Hub (paleta azul/gris, sin reproducir diseño propietario): enunciado de mayor jerarquía, tarjetas con respuestas amplias, progreso en pie fijo, acción Saltar pregunta o Guardar y avanzar según selección, fullscreen trasladado a la barra inferior. Mantener tema elegido y ausencia de corrección hasta finalizar. Práctica y repaso quedan iguales.
