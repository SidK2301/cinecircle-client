# CineCircle client handoff

The [live app](https://cinecircle-client-alpha.vercel.app/) and the [API health check](https://cinecircle-client-alpha.vercel.app/api/health) are deployed. The client and server build from their `main` branches. Siddhi owns deployment and final integration.

## Run locally

1. Clone this repo and the [server repo](https://github.com/SidK2301/cinecircle-server) into sibling directories. Use Node 24 and start MongoDB and the server first.
2. In this repo, copy `.env.example` to `.env.local`, then run `npm ci` and `npm run dev`.
3. Open `http://localhost:3000`. The development API origin is `http://localhost:4000`. In Vercel, `API_ORIGIN` points to [the Render service](https://cinecircle-server-368y.onrender.com).
4. Before opening a PR, run `npm run build` and `npm run typecheck` and test your feature signed in and signed out.

Run the server demo seed locally to sign in as `demo_member1` (Member), `demo_curator1` (Curator), or `demo_admin` (Admin). Ask Siddhi privately for the deployed demo password.

## Shared client contracts

- `CurrentUserProvider` is mounted in `app/layout.tsx`. Client components can use `useCurrentUser()` from `components/CurrentUser.tsx` for `{ user, loading, refresh }`. Wait for `loading` before acting on a missing session. Use `refresh()` after sign-in, sign-out, or session changes.
- Reuse `apiRequest` and `ApiError` from `services/api.ts` for the Express API. It prefixes `/api/`, includes session cookies, and handles JSON errors and empty 204 responses. Put feature requests in a service module.
- Public pages support signed-out browsing. When an action needs a login, link to `/login?next=${encodeURIComponent(path)}`, with a same-site path. The login page validates it through `utils/safeNext.ts`.
- Format dates through `utils/format.ts`. Use string IDs across the client and API. Match the planned URLs in the team plan and add the new links as the corresponding routes land.

## Shreyash

- Build the server-only TMDB service, Search, Details, Reviews, and Watchlist. Use the `TMDB_API_KEY` environment variable on the server. Ship TMDB, Movie upsert, and the Review model early because Itisha’s Home and Lists depend on them.
- Replace `components/UserReviews.tsx` and `components/UserWatchlist.tsx`. Keep each component’s `{ uid: string }` prop and fetch its own data.
- Replace `app/admin/AdminReviews.tsx` with the Admin review table and delete action. Route moderation through the server’s role checks.
- Own `/details/[tmdbId]` and add Itisha’s `MovieLists` component after her PR lands. Pass a string `movieId`. Register a temporary Member and post 2–3 reviews on the deployed site for the core checkpoint.

## Itisha

- Replace the temporary `components/Nav.tsx`, extend `utils/format.ts`, and own the shared layout, Home, and Privacy. Keep visible sign-in state and role-based links. Link Home and Profile, and retain sign-out in the layout.
- Replace `components/UserLists.tsx` using `{ uid: string }`. Build `MovieLists` using `{ movieId: string }` and tell Shreyash when it is ready for Details.
- Start layout and privacy work immediately. Build the Home feed once the Review model is merged. Build Lists after the Movie upsert and TMDB search service are available.
- Lead the responsive pass. Each page owner fixes issues on their own pages.

## Shared checkpoints

Use a feature branch and PR for each change. Review the API contract in the server README and use its `requests.http` examples. For the deployed core checkpoint, go from Home to Search, Details, a reviewer’s public profile, and registration, then post a review and see it on Home and the author’s profile. Siddhi runs the final integration after the placeholders are replaced.
