- [x] Remove quiz topic hints and verify active practice, exam and review.

Evidence: regression failed before removal, then 3 Playwright tests passed (practice, review, exam and new CLF prompt), Playwright CLI confirmed prompt + 4 options and no topic label; 14 Vitest tests, lint, typecheck and build passed.
