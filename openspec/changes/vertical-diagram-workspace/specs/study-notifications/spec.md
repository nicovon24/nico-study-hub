# Spec Delta

## Purpose
Comunicar resultados de acciones y solicitar decisiones de forma consistente, accesible y no intrusiva tanto en el laboratorio como en los exámenes.

## ADDED Requirements
### Requirement: Contextual notifications
The application SHALL use transient, themed, non-blocking notifications for meaningful user actions, without replacing persistent educational or error feedback.
#### Scenario: Favorite and saved architecture
- **WHEN** a learner adds/removes a favorite, saves a named architecture, or downloads an export
- **THEN** exactly one appropriate notification identifies the action and outcome without blocking the board.
#### Scenario: Signed-in synchronization
- **WHEN** a signed-in learner changes a diagram
- **THEN** success is communicated only after the server acknowledges persistence; pending or failed changes remain visibly distinguished, and failures preserve existing local recovery behavior.
#### Scenario: Simulation outcome
- **WHEN** a mission completes or placement is rejected for insufficient energy/incompatibility
- **THEN** a brief notification communicates success or the reason, with substantive simulation feedback and hints still available in the board.
#### Scenario: Accessible notification
- **WHEN** the theme changes or reduced motion is enabled
- **THEN** notification contrast, status meaning, screen-reader announcement and readable timing are preserved.

### Requirement: Explicit action confirmation
The application SHALL use a themed accessible dialog before resetting a populated mission, removing a placed service, restoring a saved plan, deleting a saved architecture, or finalizing an exam.
#### Scenario: Cancel or dismiss
- **WHEN** the learner cancels, presses Escape or dismisses an applicable confirmation
- **THEN** no mutation or exam submission occurs and focus returns to the initiating control.
#### Scenario: Confirm
- **WHEN** the learner explicitly confirms
- **THEN** exactly one intended operation executes, retains existing server validation, and communicates its outcome; destructive operations SHALL NOT run on a timer or merely by opening a toast.
