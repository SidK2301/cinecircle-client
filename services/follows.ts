import { apiRequest } from "./api";
import type { SessionUser } from "./users";

export const getFollowers = (uid: string, signal?: AbortSignal) =>
  apiRequest<SessionUser[]>(`users/${encodeURIComponent(uid)}/followers`, "GET", undefined, signal);
export const getFollowing = (uid: string, signal?: AbortSignal) =>
  apiRequest<SessionUser[]>(`users/${encodeURIComponent(uid)}/following`, "GET", undefined, signal);
export const setFollow = (uid: string, following: boolean) =>
  apiRequest<void>(`users/${encodeURIComponent(uid)}/follow`, following ? "POST" : "DELETE");
