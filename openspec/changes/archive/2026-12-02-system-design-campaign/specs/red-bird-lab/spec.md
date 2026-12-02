## ADDED Requirements
### Requirement: System Design campaign
The lab SHALL expose 60 System Design missions grouped by ten themes, with prewired diagrams, requirements, educational outcomes, review and independent progress.
#### Scenario: Select and complete a mission
- **WHEN** a learner selects and completes a System Design mission
- **THEN** the game reports the validated outcome and records independent progress.
#### Scenario: Reject incomplete architecture
- **WHEN** a mandatory slot or edge is missing
- **THEN** evaluation fails and identifies the unmet requirement.
### Requirement: Next.js entry point
The study application SHALL expose Architecture Game navigation and serve both campaigns in the existing application without adding new backend infrastructure.
#### Scenario: Open the game
- **WHEN** a learner opens Architecture Game from navigation
- **THEN** the game loads its assets and both campaigns are playable without leaving the application origin.
