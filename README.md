# CineCircle client

Use Node 24. Copy `.env.example` to `.env.local`, run `npm ci`, and start with `npm run dev`. The app runs at `http://localhost:3000`. Start the Express server on port 4000 or update `API_ORIGIN` to point to it.

On Vercel, set `API_ORIGIN` to the Render service origin. The Next.js rewrite makes `/api/*` same-origin from the browser. Verify `/api/health` at the Vercel URL before testing session flows.

## Features and routes

- `/` — trending movies, recent reviews, newest members, the signed-in member's following feed and reviews, and curator lists.
- `/search` — TMDB movie search with pagination and error states.
- `/details/[tmdbId]` — movie details and cast, reviews, average rating, list links, and watchlist actions.
- `/profile` and `/profile/[uid]` — edit your own profile or view public reviews, watchlist, lists, followers, and following.
- `/reviews/me` and `/watchlist` — manage your reviews and saved movies.
- `/lists/manage` and `/lists/[listId]` — curators manage recommendation lists; everyone can view published lists.
- `/admin` — Admin user management and review moderation.
- `/privacy` and `/team` — privacy information and the project team/repository links.

`CurrentUserProvider` is mounted in the root layout. Use `useCurrentUser()` from `components/CurrentUser.tsx` for the session and `services/users.ts` for account and profile API calls. Signup supports Members and Curators; the Admin account is seeded.

The browser sends Express API requests through the same-origin `/api/*` rewrite. The Next.js route handler `/api/movies/search` is an exception: it uses the server-side TMDB service to provide movie search for curator list management.

## TMDB

Set `TMDB_API_KEY` in `.env.local` and in Vercel, without a `NEXT_PUBLIC_` prefix. It accepts either a TMDB API key or a read access token. `services/tmdb.ts` is server-only: call `searchMovies`, `getMovieDetails` and `getTrending` from server components. `getMovieDetails` returns `null` for an unknown ID, and failures throw `TmdbError` with a status. Every `/api/*` path is forwarded to Express, so TMDB calls must not live under `/api`. For image URLs and release years in any component, use `tmdbImage` and `releaseYear` from `services/tmdbImages.ts`. Movie IDs are TMDB IDs as strings.

Run `npm run typecheck` and `npm run build` to validate the client.
