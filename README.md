# CineCircle client

Use Node 24. Copy `.env.example` to `.env.local`, run `npm ci`, and start with `npm run dev`. The app runs at `http://localhost:3000`. Start the Express server on port 4000 or update `API_ORIGIN` to point to it.

On Vercel, set `API_ORIGIN` to the Render service origin. The Next.js rewrite makes `/api/*` same-origin from the browser. Verify `/api/health` at the Vercel URL before testing session flows.

Home provides access to sign in and registration. Signed-in users can edit their profile at `/profile`, and public profiles at `/profile/[uid]` include Followers and Following. Admins can manage users at `/admin`. The Reviews tab and the profile Reviews, Watchlist, and Recommendation lists sections are integration placeholders. `CurrentUserProvider` is mounted in the root layout. Use `useCurrentUser()` from `components/CurrentUser.tsx` for the session and `services/users.ts` for account and profile API calls.

Run `npm run typecheck` and `npm run build` to validate the client.
