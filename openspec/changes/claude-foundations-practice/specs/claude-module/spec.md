# Spec Delta

## MODIFIED Requirements

### Requirement: Estado In progress
La sección Claude SHALL ofrecer práctica y repaso para Developer Foundations y Architect Foundations cuando haya preguntas disponibles; SHALL identificar el banco como material propio de estudio y SHALL impedir el modo examen hasta que su cobertura y formato estén validados.

#### Scenario: Visita a Claude
- **WHEN** se abre Claude desde el menú o su URL y el banco está disponible
- **THEN** se ven los dos perfiles, sus conteos reales, guías oficiales y la configuración de práctica y repaso, sin opción de examen.

#### Scenario: Visita a Claude sin banco
- **WHEN** se abre Claude y falta el catálogo privado
- **THEN** se informa que no hay preguntas instaladas y no se puede iniciar una sesión.

#### Scenario: Intento de examen directo
- **WHEN** un cliente intenta iniciar una sesión Claude en modo examen sin usar la interfaz
- **THEN** el servidor rechaza la configuración y no crea una sesión.

#### Scenario: Otros módulos
- **WHEN** se abre AWS o Interviews
- **THEN** conservan sus controles; el historial existente no se elimina.
