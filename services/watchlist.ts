import { apiRequest } from "./api";
import type { MovieSummary } from "./reviews";

export type WatchlistItem = { movieId: string; movie: MovieSummary | null; addedAt: string };

const id = encodeURIComponent;

export const getWatchlist = (uid: string, signal?: AbortSignal) =>
  apiRequest<WatchlistItem[]>(`users/${id(uid)}/watchlist`, "GET", undefined, signal);
export const addToWatchlist = (uid: string, movieId: string) =>
  apiRequest<WatchlistItem>(`users/${id(uid)}/watchlist`, "POST", { movieId });
export const removeFromWatchlist = (uid: string, movieId: string) =>
  apiRequest<void>(`users/${id(uid)}/watchlist/${id(movieId)}`, "DELETE");

/** Only Members and Curators keep a watchlist. */
export const canUseWatchlist = (role?: string) => role === "MEMBER" || role === "CURATOR";
