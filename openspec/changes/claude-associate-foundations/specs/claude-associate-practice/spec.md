# Spec Delta

## Purpose

Permitir estudiar la certificación Claude Certified Associate – Foundations con preguntas originales y límites de cobertura visibles.

## ADDED Requirements

### Requirement: Perfil Associate
El módulo Claude SHALL ofrecer Associate Foundations como perfil de práctica y repaso con preguntas exclusivas de ese perfil, sin alterar las sesiones o preguntas de Developer y Architect.

#### Scenario: Selección de Associate
- **WHEN** el usuario selecciona Associate Foundations en `/claude`
- **THEN** ve el conteo y los dominios de las preguntas Associate y puede iniciar una práctica.

#### Scenario: Filtro de otro perfil
- **WHEN** el usuario selecciona Developer o Architect
- **THEN** no recibe preguntas exclusivas de Associate.

### Requirement: Alcance honesto del material
El módulo SHALL enlazar la guía CCAO-F vigente e indicar que el banco Associate es material original de práctica y no un simulacro oficial.

#### Scenario: Vista de Associate
- **WHEN** el usuario abre `/claude`
- **THEN** puede consultar la guía oficial y entiende que el modo examen continúa bloqueado.
