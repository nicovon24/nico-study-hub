## ADDED Requirements
### Requirement: Optional Google identity
The study hub SHALL offer Google authentication while maintaining anonymous browser access. All signed-in exam and game operations SHALL be authorized using the verified account identity.
#### Scenario: Separate accounts
- **WHEN** a different Google user signs in
- **THEN** the previous user's private records and local cached game state are not visible.
### Requirement: Independent guest history
The application SHALL keep anonymous browser history separate from authenticated account history without offering a browser-to-account import.
#### Scenario: Account access
- **WHEN** a signed-in learner opens their account
- **THEN** the import control is absent and the retired import endpoint cannot mutate history.
