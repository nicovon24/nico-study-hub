## Context
History currently queries sessions with attempt count only; results calculate correct/attempt count. GameAttempt stores passed, eventIndex and result (simulation checks and completion). The lab calls its existing GET before restoring state; on failure only a hidden status changes and body remains inert.
## Design
- Use one pure summary for History and Results, numerator correct / all recorded attempts; skipped included. Round down to one decimal so displayed 75 never disagrees with threshold. Exam pass iff completed and exact ratio >= 75%; show orientative explanation, no official score claim. Practice/review show percent without pass; abandoned may show partial percentage explicitly, active never final score.
- Query existing owner-scoped game attempts; each row is one persisted attempt, use stored boolean verdict, and count actual checks (base + current event rules for advanced, checks array for ordinary). Malformed old result has unavailable percentage, never fabricated. Show event index and completion explicitly. Keep date and modality filtering; no guest history invention.
- Static lab loading overlay visible before script initialization; main/header inert only while loading, retry remains usable in error state. Loading route uses a matching light-weight shell for React navigation; no forced delay. Reduced motion and accessible status.
## Risks
Cloud timeout or failure must not silently switch account to guest; maintain retry and no state mutation. No change to scoring, access, persistence or Prisma.
