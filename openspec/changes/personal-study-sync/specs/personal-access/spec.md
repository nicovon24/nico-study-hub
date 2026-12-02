## ADDED Requirements
### Requirement: Optional Google identity
The study hub SHALL offer Google authentication while maintaining anonymous browser access. All signed-in exam and game operations SHALL be authorized using the verified account identity.
#### Scenario: Separate accounts
- **WHEN** a different Google user signs in
- **THEN** the previous user's private records and local cached game state are not visible.
### Requirement: Confirmed guest data import
The application SHALL allow explicit, idempotent import of the current guest browser's prior exam history and local game data.
#### Scenario: Repeat import
- **WHEN** a previously imported guest attempts to import the same data again
- **THEN** history is not duplicated and newer cloud mission state is not overwritten.
