## ADDED Requirements
### Requirement: Accessible game navigation
The lab SHALL provide a clear return to the Study Hub and allow the learner to return to the previous campaign mission without losing its state. Only tutorial, AWS and System Design SHALL be selectable.
#### Scenario: Return after advancing
- **WHEN** a learner advances then selects the previous mission
- **THEN** the previous architecture and completion state are restored.
#### Scenario: Hidden unfinished module
- **WHEN** an old save has Claude as its last mission
- **THEN** the lab resumes an available mission without deleting the saved Claude data.
