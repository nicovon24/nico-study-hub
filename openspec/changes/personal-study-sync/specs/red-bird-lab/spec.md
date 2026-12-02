## ADDED Requirements
### Requirement: Personal architecture library
The lab SHALL allow learners to favorite missions, save named copies of their current architecture, search and filter the library, restore saved copies and export the current diagram as SVG, PNG or print/PDF.
#### Scenario: Save and retrieve
- **WHEN** a learner saves a diagram or marks a mission as favorite
- **THEN** the library lists it and restores the saved architecture or opens the mission.
### Requirement: Account-scoped synchronization
Authenticated learners SHALL synchronize mission state, bookmarks, snapshots and validated attempts across browsers.
#### Scenario: Concurrent edit
- **WHEN** a stale revision is submitted
- **THEN** the server rejects it without overwriting the newer state.
#### Scenario: Resume a simulation
- **WHEN** a learner opens the lab on another browser
- **THEN** the current mission and validated event prefix are recovered.
