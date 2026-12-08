## ADDED Requirements
### Requirement: Manual question annotations
The quiz SHALL support highlighting selected prompt text and independently crossing out options in all active study modes.
#### Scenario: Highlight and remove
- **WHEN** a student highlights a selected text range, removes a mark or clears all marks
- **THEN** the current prompt renders the corresponding highlights without changing its text or revealing answers.
#### Scenario: Cross out an option
- **WHEN** a student toggles an option's strike control
- **THEN** its visual annotation changes without changing the selected response.
#### Scenario: Resume
- **WHEN** a student navigates, reloads or resumes an owned session
- **THEN** annotations remain scoped to the corresponding session question.
#### Scenario: Invalid or unauthorized annotation
- **WHEN** a mutation targets a foreign, closed or invalid question or range
- **THEN** the server rejects it without changing stored answers or annotations.
