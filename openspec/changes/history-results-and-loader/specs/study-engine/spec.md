## ADDED Requirements
### Requirement: History score and practice exam verdict
The history and session results SHALL display percent correct from recorded attempts, including skipped responses in completed simulated exams. Completed exams SHALL display approved or not approved against a clearly orientative 75% target; active/abandoned sessions and practice/review SHALL not receive exam verdicts.
#### Scenario: Completed exam
- **WHEN** a completed simulated exam contains recorded responses
- **THEN** history and detail show the same percentage and verdict using the exact correct ratio.
#### Scenario: Incomplete or non-exam
- **WHEN** a session is active, abandoned or practice/review
- **THEN** it is not misrepresented as a completed approved or failed exam.
