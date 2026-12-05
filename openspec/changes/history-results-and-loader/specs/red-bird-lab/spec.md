## ADDED Requirements
### Requirement: Accessible initial loading and recovery
The lab SHALL show a branded loading state before restoring cloud or local progress, and an actionable retry state if the cloud request fails without falling back to a different identity.
#### Scenario: Slow or failed initialization
- **WHEN** state retrieval is pending or fails
- **THEN** loading is visible, controls are not prematurely interactive, and a failure allows retry.
### Requirement: Persisted simulation history
The history SHALL display actual saved architecture attempts for the current owner, with mission, date, event, percentage of recorded checks when available, and persisted verdict. A partial event approval SHALL not be presented as full mission completion.
#### Scenario: Saved simulation
- **WHEN** a signed-in learner validates a simulation
- **THEN** its recorded result appears in history, including incomplete or failed events, with no fabricated attempts.
