## Why
A single optional Google identity should preserve study sessions, game progress, bookmarks and architecture snapshots across devices.
## What Changes
- Add game favorites, saved diagrams, SVG/PNG/print export and library.
- Optional Google OAuth with existing browser access retained.
- Account-scoped game synchronization, server-side validation and append-only attempts.
- Keep guest exam and game data separate (browser-to-account import retired; previously imported records preserved).
## Impact
Additive Prisma migration on existing Neon development branch; production remains unchanged until separately released.
