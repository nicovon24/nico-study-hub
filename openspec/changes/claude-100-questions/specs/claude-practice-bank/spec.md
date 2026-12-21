# Spec Delta

## Purpose

Offer exactly 100 available practice questions for each Claude Foundations profile.

## ADDED Requirements

### Requirement: Exact profile counts

The Claude catalog SHALL expose exactly 100 unique objective questions to each Associate, Developer, and Architect profile, including after filters are applied for the profile's default English view.

#### Scenario: Profile cards and setup

- **WHEN** the user opens `/claude` and selects each profile
- **THEN** its card and default setup show 100 available questions.

#### Scenario: Profile isolation

- **WHEN** the user starts a profile session
- **THEN** its questions belong to that profile and no exclusive question from another profile appears.

### Requirement: Stable history and honest scope

The catalog SHALL retain existing IDs and stored attempt history, keep the private source artifact untouched, and describe the 100-question sets as original practice material rather than official exam simulations.

#### Scenario: Existing session

- **WHEN** a user opens a saved session containing a question excluded from the current Developer selection
- **THEN** its stored question and attempt remain readable.

#### Scenario: Exam mode

- **WHEN** the user configures a Claude session
- **THEN** only practice and review modes are available.
