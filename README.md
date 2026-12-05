# CineCircle client

Use Node 24. Copy `.env.example` to `.env.local`, run `npm ci`, and start with `npm run dev`. The app runs at `http://localhost:3000`. Start the Express server on port 4000 or update `API_ORIGIN` to point to it.

On Vercel, set `API_ORIGIN` to the Render service origin. The Next.js rewrite makes `/api/*` same-origin from the browser. Verify `/api/health` at the Vercel URL before testing session flows.

Phase 1 includes Home, Sign in, Register, and Sign out. Navigation links are added as their pages become available. `CurrentUserProvider` is mounted in the root layout. Use `useCurrentUser()` from `components/CurrentUser.tsx` for the session and `services/users.ts` for account and profile API calls.

Run `npm run typecheck` and `npm run build` to validate the client.
