## ADDED Requirements
### Requirement: Completed session statistics
Statistics and adaptive review SHALL derive exclusively from completed study sessions, including existing historical data.
#### Scenario: Abandoned or active practice
- **WHEN** a session contains confirmed responses but is active or abandoned
- **THEN** its responses, time and review progress do not contribute to statistics.
### Requirement: History performance grouping
History SHALL chart completed sessions by attempt, local day, Monday-based week, month or year, with equal-weight session averages and existing filters.
#### Scenario: Grouped completed results
- **WHEN** the user changes grouping
- **THEN** the chart displays real session percentages including skipped answers, with counts and no invented values.
### Requirement: Delete abandoned session
The system SHALL permit individual deletion with confirmation only for abandoned sessions owned by the current user.
#### Scenario: Confirm deletion
- **WHEN** the user confirms deletion of an owned abandoned session
- **THEN** the session and its attempts are deleted atomically, other sessions and favorites are preserved, and the UI reports success.
#### Scenario: Refused deletion
- **WHEN** the requested session is not abandoned or not owned by the user
- **THEN** no data is deleted.
