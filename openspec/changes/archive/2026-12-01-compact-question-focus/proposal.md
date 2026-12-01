# Proposal

## Why
La pantalla de preguntas actual dedica mucho alto al encabezado, botones con texto, grilla completa de navegación y tarjetas. Se busca recuperar la experiencia de los simuladores anteriores: una pregunta a la vez, controles compactos y posibilidad de concentrarse sin scroll general.

## What Changes
- Barra compacta con progreso, modalidad, tiempo, estrella de favorito, bandera de examen y pantalla completa.
- Navegación anterior/siguiente, favoritos, bandera y guardar/salir con iconos SVG sin texto visible, nombres accesibles y tooltips; confirmar respuesta y finalizar mantienen texto breve por su importancia.
- Modo enfoque que oculta la navegación lateral; pantalla completa real cuando el navegador la admite, con fallback a vista de enfoque dentro de la ventana.
- Opciones y controles más densos, paleta de preguntas plegable y feedback dentro de la misma vista. En pantallas normales la pregunta debe caber siempre que su contenido lo permita; contenido excepcionalmente largo tiene scroll interno sin recorte.

## Capabilities
### New Capabilities
- `question-focus-ui`: presentación compacta, iconos accesibles y modo pantalla completa para sesiones.

### Modified Capabilities
Ninguna. Se conserva el comportamiento del motor de estudio.

## Impact
Pantalla /study/[sessionId], QuestionForm, componentes de presentación, CSS y E2E. Sin cambios en Prisma, Neon, bancos, autenticación ni corrección. No incluye rediseño del dashboard, cambios de flujo, deploy o implementación en esta planificación.
