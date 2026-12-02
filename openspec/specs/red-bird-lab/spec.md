# red-bird-lab Specification

## Purpose

Provide a local, guided architecture study laboratory with deterministic interactions, prewired diagrams, reusable educational feedback, and independent learning progress without provisioning real infrastructure.

## Requirements

### Requirement: Guided onboarding and progress
The local simulator SHALL resume a challenge after the tutorial is completed or skipped, and preserve configurations, validated outcomes, and interview drafts across reloads.
#### Scenario: Resume after completing tutorial
- **WHEN** the learner completes or skips the tutorial and reloads
- **THEN** the simulator opens a non-tutorial mission and retains valid progress
#### Scenario: Invalid local storage
- **WHEN** persisted data is malformed or incompatible
- **THEN** the simulator recovers to a usable initial state without executing stored content

### Requirement: Unspoiled challenge
The challenge SHALL show names and costs without revealing answers by category, descriptions, empty-slot labels or compatibility highlighting before requested hints or validation.
#### Scenario: Incorrect placement
- **WHEN** a learner selects an incompatible card and attempts placement
- **THEN** the placement is rejected with neutral feedback and the architecture remains unmodified
#### Scenario: Request a hint
- **WHEN** a learner requests a hint
- **THEN** a conceptual hint is presented, and an explicit subsequent request can reveal the recommended service

### Requirement: Complete focused lab
The simulator SHALL maintain accessible responsive architecture and hand, in 3D or map, with coherent navigation and Learn/Interview views.
#### Scenario: Complete the campaign
- **WHEN** the learner places compatible services and validates each mission
- **THEN** next mission or review is available and all completed challenges are retained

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

### Requirement: Accessible game navigation
The lab SHALL provide a clear return to the Study Hub and allow the learner to return to the previous campaign mission without losing its state. Only tutorial, AWS and System Design SHALL be selectable.
#### Scenario: Return after advancing
- **WHEN** a learner advances then selects the previous mission
- **THEN** the previous architecture and completion state are restored.
#### Scenario: Hidden unfinished module
- **WHEN** an old save has Claude as its last mission
- **THEN** the lab resumes an available mission without deleting the saved Claude data.

### Requirement: Exact study resume
The lab SHALL remember the last opened available mission, even when it is completed, and retain completion and saved architecture when the learner leaves or reloads. Each campaign SHALL remember its last opened mission independently.
#### Scenario: Reopen a solved level
- **WHEN** the learner solves level four, leaves the game and opens it again
- **THEN** level four and its solved state are restored, with all completed levels marked.
#### Scenario: Switch campaigns
- **WHEN** the learner switches from a visited AWS level to System Design and back
- **THEN** each campaign restores its own last opened level.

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
