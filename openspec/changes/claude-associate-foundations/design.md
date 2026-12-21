# Design

## Context

Claude usa un catálogo privado de 120 preguntas en Neon. `bankFor` ya incorpora contenido original versionado en JSON para Interviews. Los IDs de Developer y Architect se conservan.

## Goals / Non-Goals

**Goals:** añadir un banco inicial Associate con seis dominios, IDs únicos, fuentes y explicaciones; habilitarlo en el mismo motor de práctica y repaso.

**Non-Goals:** presentar equivalencia con el examen oficial, habilitar simulacros, modificar el catálogo privado o desplegar.

## Decisions

- Usar `content/claude-associate-original.json` con preguntas originales. El catálogo servidor lo agrega al banco privado, sin sincronización manual ni duplicación en Neon.
- Usar el ID de perfil `associate` y preguntas `claude:associate-*`; sus intentos quedan aislados de los otros perfiles.
- Distribuir el lote inicial entre los seis dominios de la guía v1.1. Los conteos se calculan desde el catálogo real y el examen sigue deshabilitado.

## Risks / Trade-offs

- Un lote inicial tiene cobertura limitada → se informa como práctica y se documentan dominios y tareas editoriales pendientes.
- La guía y capacidades de Claude cambian → fuentes y fecha quedan registradas; revisar antes de ampliar o desplegar.
