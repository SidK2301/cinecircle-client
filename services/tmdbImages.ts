// Client-safe helpers for TMDB image URLs. These need no API key.
export type PosterSize = "w92" | "w154" | "w185" | "w342" | "w500" | "w780" | "original";
export type ProfileSize = "w45" | "w185" | "h632" | "original";
export type BackdropSize = "w300" | "w780" | "w1280" | "original";

const IMAGE_BASE = "https://image.tmdb.org/t/p";

export function tmdbImage(path: string | null | undefined, size: PosterSize | ProfileSize | BackdropSize = "w342") {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export function releaseYear(releaseDate: string | null | undefined) {
  return releaseDate ? releaseDate.slice(0, 4) : null;
}
