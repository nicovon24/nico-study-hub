- [x] 1. Red/green range normalization and validation.
- [x] 2. Persist annotations with owner checks, separate from scoring.
- [x] 3. Highlight and strike UI, keyboard/mobile/fullscreen interaction.
- [x] 4. Verify tests, build, browser and review.

Verification: RED then 16 Vitest tests passed; 6 Playwright E2E tests passed (highlight mode, individual and bulk removal, independent strike, answer persistence, reload/exit/resume, owner/invalid range refusal, exam skipped score, compact/fullscreen/mobile, regression). Playwright CLI desktop/mobile screenshots reviewed. Independent review confirmed ownership and atomicity; selection cache and disabled mark focus corrected. Lint, typecheck and build passed. No schema changes.
