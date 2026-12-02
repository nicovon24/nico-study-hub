# Personal study sync

## Local validation
- Optional Google login at /login; guests retain direct access.
- /account shows the connected identity and offers explicit import of prior browser data.
- In Architecture Game, the star beside the mission title favorites the current mission; save creates a named copy of the actual placed services; export offers SVG, PNG and print/PDF.
- Use Favorites to search, filter, reopen and remove saved diagrams. Guest study remains local; authenticated study is scoped to the same User as exams.
- Simulations are evaluated on the server for signed-in users. Revision conflicts refuse stale writes, preserve a local backup and allow downloading pending changes. Reopen the page to load the cloud state.
- Existing guest history is imported only on confirmation, in a transaction, without duplicating attempts. Historic game completion imported from the browser is identified separately from verified attempts.

## Configuration
Keep GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, AUTH_SECRET, DATABASE_URL and DATABASE_URL_UNPOOLED private; use the existing Development branch for local migrations and tests. `.env.example` contains names only. The Auth.js Google callback is /api/auth/callback/google for both environments.

## Release checklist
1. Test the real OAuth flow at http://localhost:3000/login with an authorized Google account.
2. Configure preview OAuth callback and development database in Vercel if a preview is required.
3. Confirm production credentials in Vercel and verify production callback https://nico-study-hub.vercel.app/api/auth/callback/google.
4. Review the additive migration and run Prisma migrate deploy against production only after release approval.
5. Deploy, then verify login, guest access, favorites and cloud resume. Do not upload private question banks or local environment files.

Automated tests exercise guest and signed test sessions against Neon Development, not external Google authentication. The additive production migration is applied after the owner approves release. Verify the real Google sign-in separately from the automated signed-session checks.
