# red-bird-lab Specification

## Purpose

TBD - created by archiving change red-bird-walking-skeleton. Update Purpose after archive.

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
