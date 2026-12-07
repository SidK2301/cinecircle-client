import { apiRequest } from "./api";

export type ListItem = {
  movie: string;
  note: string;
  order: number;
};

export type RecommendationList = {
  _id: string;
  curator: string;
  title: string;
  description: string;
  items: ListItem[];
  createdAt: string;
  updatedAt: string;
};

export type MovieSearchResult = {
  id: string;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
};

export const getListsByCurator = () => apiRequest<RecommendationList[]>("lists");
export const getList = (lid: string) => apiRequest<RecommendationList>(`lists/${encodeURIComponent(lid)}`);
export const createList = (input: { title: string; description?: string; items?: ListItem[] }) =>
  apiRequest<RecommendationList>("lists", "POST", input);
export const updateList = (lid: string, input: { title?: string; description?: string; items?: ListItem[] }) =>
  apiRequest<RecommendationList>(`lists/${encodeURIComponent(lid)}`, "PUT", input);
export const deleteList = (lid: string) => apiRequest<void>(`lists/${encodeURIComponent(lid)}`, "DELETE");
export const getListsForMovie = (movieId: string) =>
  apiRequest<RecommendationList[]>(`movies/${encodeURIComponent(movieId)}/lists`);
export const getPublicListsForUser = (uid: string, signal?: AbortSignal) =>
  apiRequest<RecommendationList[]>(`users/${encodeURIComponent(uid)}/lists`, "GET", undefined, signal);

export async function searchMoviesForList(criteria: string, signal?: AbortSignal): Promise<MovieSearchResult[]> {
  if (!criteria.trim()) return [];
  const response = await fetch(`/api/movies/search?criteria=${encodeURIComponent(criteria)}`, { signal });
  if (!response.ok) return [];
  const data = await response.json();
  return data.results ?? [];
}
