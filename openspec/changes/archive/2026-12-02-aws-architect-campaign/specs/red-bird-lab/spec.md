## ADDED Requirements
### Requirement: Advanced AWS architecture campaign
The game SHALL offer 60 AWS missions with preserved original IDs and six additional groups, Foundation/Associate/Advanced/Architect difficulty, and visually distinct topology zones.
#### Scenario: Run sequential challenges
- **WHEN** a learner validates an advanced mission
- **THEN** the current simulated event reports deterministic pass/failure, measured game units and feedback; completion requires all events.
#### Scenario: Design alternatives and repair
- **WHEN** a learner places a permissible but inadequate card or modifies a solution
- **THEN** relevant event conditions evaluate the actual graph, failed earlier events are revalidated, and a valid alternate solution can pass.
#### Scenario: Resume
- **WHEN** a learner leaves or reloads mid-mission
- **THEN** the selected architecture and validated event prefix are restored without removing prior progress.
