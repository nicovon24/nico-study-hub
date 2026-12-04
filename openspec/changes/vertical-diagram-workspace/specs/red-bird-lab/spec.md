# Spec Delta

## ADDED Requirements
### Requirement: Vertical diagram presentation
The simulator SHALL default to a top-down map where the main data flow is legible, preserving branching, parallel lanes, zones and directional semantics. 3D and horizontal orientation SHALL remain available as fallback views.
#### Scenario: Branching architecture
- **WHEN** a learner opens a mission with multiple dependencies
- **THEN** entry, related services and downstream dependencies are grouped visually, arrows connect actual prewired endpoints, and cards and labels remain readable without overlapping.
#### Scenario: Complex or cyclic architecture
- **WHEN** a mission contains multiple zones, control paths, feedback loops or bidirectional relationships
- **THEN** those relationships remain distinct and directed; no graph edge is silently omitted or fabricated.
#### Scenario: Layout change and saved progress
- **WHEN** the learner switches map/3D or orientation, restores a saved plan, or reloads
- **THEN** node IDs, placements, allowed services, budget, validated events, favorites, completion and server-persisted state remain unchanged by presentation alone.
#### Scenario: Diagram export
- **WHEN** the learner exports SVG, PNG or print/PDF
- **THEN** the export reflects the selected orientation and the actual placed components and active relationships, without revealing missing answers.

### Requirement: Responsive compact catalog
The simulator SHALL prioritize the diagram while keeping the available cards and primary actions reachable in the same workspace.
#### Scenario: Desktop and landscape tablet
- **WHEN** the viewport has adequate width
- **THEN** the diagram is the primary area, the compact catalog appears on its right, and case/Red details remain accessible without a permanently competing third column.
#### Scenario: Mobile or narrow viewport
- **WHEN** the screen cannot comfortably fit the lateral catalog
- **THEN** the board appears above a compact horizontally scrollable card tray, selection and placement work by touch, and there is no horizontal page overflow or hidden validation action.
#### Scenario: Large catalog
- **WHEN** the mission has more cards than fit in the panel
- **THEN** only the catalog scrolls as necessary, selected card and energy are apparent, and the diagram remains usable without scrolling the entire page.
#### Scenario: Unspoiled challenge
- **WHEN** a challenge has not been validated and no hint is requested
- **THEN** cards and empty slots reveal no extra solution clues, and existing hint, selection, keyboard and drag interactions remain available.

### Requirement: Compact study chrome and Zen
The embedded lab SHALL use a compact unified navigation row, compact mission/tutorial controls, and a board toolbar with secondary actions in an accessible disclosed menu. It SHALL provide a reversible Zen mode that preserves the active mission, tutorial guidance, deck, validation and recovery controls.
#### Scenario: Laptop
- **WHEN** a learner opens the tutorial at 1150×636 CSS pixels
- **THEN** the visible diagram height is at least 410px, the catalog and primary controls remain visible, and dashboard/account navigation remains reachable.
#### Scenario: Zen
- **WHEN** the learner enters Zen mode
- **THEN** secondary navigation collapses and the visible diagram grows, without mutating mission progress; Escape or the explicit exit control restores the normal workspace.
#### Scenario: Alternate view
- **WHEN** the learner opens the tools menu
- **THEN** save, orientation, 2D/3D and rotation remain reachable; selection or dismissal closes the menu and does not alter the canonical graph.
