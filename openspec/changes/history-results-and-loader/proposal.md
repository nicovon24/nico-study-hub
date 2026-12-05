## Why
The architecture lab is initially blank while synchronizing, and History lists sessions but omits their score and verdict.
## What Changes
- Branded initial loading state with accessible status and retry on cloud failure.
- History shows actual percent and a practice-exam verdict using an explicitly orientative 75% target; active and abandoned sessions never get a completed verdict.
- Include persisted architecture simulation attempts separately with event/mission result and percentage of actual fulfilled checks.
## Capabilities
### Modified Capabilities
- `study-engine`: consistent history and detail result presentation.
- `red-bird-lab`: initial load feedback and persisted simulation history.
## Impact
UI, read-only owner-scoped existing queries, pure result helpers. No schema changes or new external dependencies. No production deployment until approved.
