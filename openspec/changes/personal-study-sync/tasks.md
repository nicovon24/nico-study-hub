- [x] Configure private environment variables and local branch.
- [x] Implement favorites, saved architecture library and diagram export.
- [x] Implement Google login and unified server identity.
- [x] Implement Prisma game storage, validation, and account-scoped synchronization.
- [x] Retire browser-to-account import, including API; preserve existing imported records.
- [x] Verify development migrations, unit/browser/ownership tests and build; review privacy independently.

Release gate outside implementation: complete an actual Google OAuth login with the owner's account and expressly approve production deployment. The automated account tests use signed test sessions against Neon Development; no authentication bypass is shipped.
