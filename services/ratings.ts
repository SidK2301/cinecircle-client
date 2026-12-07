// Server-only: reads rating stats from the Express API while a server component renders.
// Browser code should use relative /api requests through services/api.ts instead.
if (typeof window !== "undefined") {
  throw new Error("services/ratings.ts is server-only. Use it from a server component.");
}

export type RatingStats = Record<string, { average: number; count: number }>;

const apiOrigin = () => (process.env.API_ORIGIN || "http://localhost:4000").replace(/\/$/, "");

/**
 * Local CineCircle ratings for the given TMDB IDs. Returns null if the API can't be reached,
 * so pages can still render and simply leave ratings out (rather than claim "No reviews").
 */
export async function getRatingStats(movieIds: string[]): Promise<RatingStats | null> {
  const ids = [...new Set(movieIds)].slice(0, 50);
  if (!ids.length) return {};
  try {
    const response = await fetch(`${apiOrigin()}/api/movies/ratings?ids=${encodeURIComponent(ids.join(","))}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000)
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
