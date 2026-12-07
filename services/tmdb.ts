// Server-only TMDB client. Import it from server components, route handlers or
// server actions only: it reads TMDB_API_KEY, which must never reach the browser.
// For poster and profile image URLs in client components, use services/tmdbImages.ts.
if (typeof window !== "undefined") {
  throw new Error("services/tmdb.ts is server-only. Use it from a server component.");
}

const TMDB_BASE = "https://api.themoviedb.org/3";

export type MovieSummary = {
  id: string;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  overview: string;
};

export type CastMember = {
  id: string;
  name: string;
  character: string;
  profilePath: string | null;
};

export type MovieDetails = MovieSummary & {
  backdropPath: string | null;
  tagline: string;
  runtime: number | null;
  genres: string[];
  cast: CastMember[];
};

export type SearchResults = {
  results: MovieSummary[];
  page: number;
  totalPages: number;
  totalResults: number;
};

export class TmdbError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type RawMovie = {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  release_date?: string;
  overview?: string;
};

type RawDetails = RawMovie & {
  backdrop_path?: string | null;
  tagline?: string;
  runtime?: number | null;
  genres?: { id: number; name: string }[];
  credits?: { cast?: { id: number; name: string; character?: string; profile_path?: string | null }[] };
};

const CAST_LIMIT = 12;
const TIMEOUT_MS = 8000;
const UNAVAILABLE = "Movie information isn’t available right now. Try again later.";

function errorFor(status: number) {
  if (status === 404) return new TmdbError(404, "Movie not found.");
  if (status === 429) return new TmdbError(429, "The movie database is busy right now. Wait a moment and try again.");
  if (status === 401) {
    // A rejected key is a setup problem: log it for the team, show visitors a plain message.
    console.error("TMDB rejected TMDB_API_KEY (401). Check the key in the environment.");
    return new TmdbError(503, UNAVAILABLE);
  }
  return new TmdbError(502, "The movie database returned an error. Try again.");
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}, revalidate = 3600): Promise<T> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    console.error("TMDB_API_KEY is not set.");
    throw new TmdbError(503, UNAVAILABLE);
  }

  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);

  // Accept either a v4 read access token (a JWT) or a v3 API key.
  const headers: Record<string, string> = { Accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);

  let response: Response;
  try {
    // The timeout keeps a slow TMDB from holding the page open. A signal turns off per-render
    // memoization but not the revalidate cache; getMovieDetails callers dedupe with React cache.
    response = await fetch(url, { headers, next: { revalidate }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new TmdbError(504, "The movie database took too long to respond. Try again.");
    }
    throw new TmdbError(502, "Could not reach the movie database. Try again.");
  }
  if (!response.ok) throw errorFor(response.status);
  try {
    return (await response.json()) as T;
  } catch {
    throw new TmdbError(502, "The movie database returned an error. Try again.");
  }
}

function toSummary(movie: RawMovie): MovieSummary {
  return {
    id: String(movie.id),
    title: movie.title ?? movie.name ?? "Untitled",
    posterPath: movie.poster_path ?? null,
    releaseDate: movie.release_date || null,
    overview: movie.overview ?? ""
  };
}

export const isTmdbId = (id: string) => /^\d{1,10}$/.test(id);

export async function searchMovies(query: string, page = 1): Promise<SearchResults> {
  const trimmed = query.trim();
  if (!trimmed) return { results: [], page: 1, totalPages: 0, totalResults: 0 };
  const data = await tmdbFetch<{ results: RawMovie[]; page: number; total_pages: number; total_results: number }>(
    "/search/movie",
    { query: trimmed, page: String(page), include_adult: "false" },
    600
  );
  return {
    results: data.results.map(toSummary),
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results
  };
}

/** Returns null when TMDB has no movie with this ID. */
export async function getMovieDetails(id: string): Promise<MovieDetails | null> {
  if (!isTmdbId(id)) return null;
  try {
    const data = await tmdbFetch<RawDetails>(`/movie/${id}`, { append_to_response: "credits" });
    return {
      ...toSummary(data),
      backdropPath: data.backdrop_path ?? null,
      tagline: data.tagline ?? "",
      runtime: data.runtime ?? null,
      genres: (data.genres ?? []).map((genre) => genre.name),
      cast: (data.credits?.cast ?? []).slice(0, CAST_LIMIT).map((person) => ({
        id: String(person.id),
        name: person.name,
        character: person.character ?? "",
        profilePath: person.profile_path ?? null
      }))
    };
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return null;
    throw error;
  }
}

export async function getTrending(timeWindow: "day" | "week" = "week"): Promise<MovieSummary[]> {
  const data = await tmdbFetch<{ results: RawMovie[] }>(`/trending/movie/${timeWindow}`);
  return data.results.map(toSummary);
}
