## ADDED Requirements
### Requirement: Exact study resume
The lab SHALL remember the last opened available mission, even when it is completed, and retain completion and saved architecture when the learner leaves or reloads. Each campaign SHALL remember its last opened mission independently.
#### Scenario: Reopen a solved level
- **WHEN** the learner solves level four, leaves the game and opens it again
- **THEN** level four and its solved state are restored, with all completed levels marked.
#### Scenario: Switch campaigns
- **WHEN** the learner switches from a visited AWS level to System Design and back
- **THEN** each campaign restores its own last opened level.
