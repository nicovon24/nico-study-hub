## ADDED Requirements
### Requirement: AWS architecture campaign
The prototype SHALL contain 30 selectable AWS missions grouped by topic, with prewired diagrams, limited energy, neutral cards, requirements, feedback, review questions and official references.
#### Scenario: Complete a mission
- **WHEN** the learner fills the required slots and validates the dependencies within budget
- **THEN** the simulator reports the outcome and preserves completion for that mission.
#### Scenario: Incorrect solution
- **WHEN** a required slot or link is missing or a placement is incompatible
- **THEN** the simulation does not pass and supplies educational feedback.
#### Scenario: Resume independent missions
- **WHEN** the learner switches missions or reloads the browser
- **THEN** drafts and completion are restored independently without destroying V1 progress.
