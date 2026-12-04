# Tasks

## 1. Baseline and pilot
- [x] 1.1 Create a feature branch after approval; capture current diagram, cards and confirmation screenshots at desktop/mobile and identify three topology pilots plus one System Design example.
- [x] 1.2 Add RED geometry tests for pilot layouts: every canonical slot/edge retained, entry top, no card overlap, zones contain their members, endpoints bounded.
- [x] 1.3 Implement the pure layout projection and directional SVG routing for pilots, plus vertical/horizontal and 2D/3D toggles; green geometry tests and browser checks of placements, hints and validation.

## 2. Responsive workspace and catalog
- [x] 2.1 Implement board-first grid on desktop with compact card panel at right, narrow bottom tray, contextual Case/Red panel; responsive Playwright checks with no horizontal page overflow, visible board and reachable controls.
- [x] 2.2 Refine card/slot density, selected states, directional labels, zone lines and failure feedback without spoilers; test keyboard/touch and drag placement, insufficient energy, and viewport-specific label legibility.
- [x] 2.3 Complete expansion across 120 missions + tutorial through shared layout and narrowly scoped overrides; run geometry and existing deterministic engine tests for every mission, inspect complex outliers in both orientations.
- [x] 2.4 Adapt SVG/PNG/print export to same visual projection; verify actual nodes/edges, orientation, escaped labels and no clipping or answer leakage.

## 3. Toasts and confirmations
- [x] 3.1 Pin one SweetAlert2 dependency, verify peer/build compatibility, bundle approved assets locally using existing preparation script, and define common theme/semantic options; test standalone and Next iframe.
- [x] 3.2 Add non-blocking toasts for explicit favorite/save/export/validation/error events; test guest success, signed-in acknowledgment, sync conflict and deduplication while preserving inline Red feedback.
- [x] 3.3 Replace native confirm for reset, removing service, restoring plan, deleting snapshot and exam completion; test cancel/Escape no-op, confirm exactly once, stale context guard and keyboard focus.
- [x] 3.4 Validate all popup placement and contrast in light/dark, fullscreen and mobile; respect reduced motion and run focused accessibility checks.

## 4. Acceptance and release readiness
- [x] 4.1 Execute lint, typecheck, build, Vitest, game engine and Playwright regression suite (including cross-browser logged-in resume and unchanged guest state); document evidence.
- [x] 4.2 Inspect desktop/mobile before/after screenshots, run Impeccable detector and review diff versus specification; correct blockers and repeat affected checks. Update existing design/usage documentation.
- [x] 4.3 Present local playable version and readiness; keep production unchanged until explicit approval.

## Verification evidence (local, before commit)
- RED geometry test failed before new projection existed; GREEN: 121 playable scenes × 2 orientations × 4 screen sizes, with canonical IDs/wiring preserved and bounded nonoverlapping cards.
- 28 game tests and 9 Vitest tests passed; full Playwright regression suite passed 15/15 at integration. Final focused V4 tests passed after refinements, including drag/drop, cancel/confirm reset/removal/restore/delete, portrait print, favorites, cross-viewport layout; account sync regression passed in the targeted suite. Real OAuth not repeated because identity is unchanged.
- Lint, TypeScript and Next build passed. OpenSpec strict validation passed. Standalone generated lab and Next iframe both show SweetAlert2.
- Impeccable scan: legend undersize corrected; grid advisory is intentional actual diagram canvas. Visual inspection: desktop, mobile, tablet, low-height landscape, light/dark, 3D, confirmation. Low-height landscape uses internal board scroll; mobile dense relationship labels remain available in Case/Red details.
- Local app available for owner review. No commit, push, migration or production deploy for this change.

## 5. Laptop compact workspace
- [x] 5.1 Consolidate embedded navigation and compact mission/tutorial/board tools; test 1150×636 board height and all primary controls, and mobile.
- [x] 5.2 Add reversible Zen mode and accessible tools menu; test keyboard dismissal, menu actions and state preservation.
- [x] 5.3 Verify visual captures and affected browser regressions, build/lint/types; present local result without committing or publishing.

### Compact verification
- Laptop 1150×636 measured canvas 251px before, 414px after (+65%), 496px in Zen (~78% of total height). Mobile 390×844 retains one toolbar row, visible cards, usable board and no horizontal page overflow. Case/Red and tools remain available; Escape and explicit Zen exit restore navigation.
- 9 targeted architecture/sync regressions passed; final 3 focused Playwright scenarios passed including tools disclosure/keyboard dismissal, Zen, 3D/orientation behavior, exports, confirmations. 28 game tests, 9 Vitest tests, lint/typecheck/build passed. No commit or deployment.
