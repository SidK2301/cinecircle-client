import { apiRequest } from "./api";

export type Role = "MEMBER" | "CURATOR" | "ADMIN";
export type SessionUser = {
  _id: string;
  username: string;
  role: Role;
  firstName: string;
  lastName: string;
};
export type PublicProfile = SessionUser & {
  createdAt: string;
  favoriteGenres?: string[];
  specialty?: string;
  bio?: string;
  email?: string;
  phone?: string;
};

function userRequest<T>(path: string, method?: string, body?: object, signal?: AbortSignal) {
  return apiRequest<T>(`users/${path}`, method, body, signal);
}

export const signup = (username: string, password: string, role: Exclude<Role, "ADMIN">) =>
  userRequest<SessionUser>("signup", "POST", { username, password, role });
export const signin = (username: string, password: string) =>
  userRequest<SessionUser>("signin", "POST", { username, password });
export const signout = () => userRequest<void>("signout", "POST");
export const getSession = () => userRequest<SessionUser>("profile", "POST");
export const getProfile = (uid: string, signal?: AbortSignal) =>
  userRequest<PublicProfile>(encodeURIComponent(uid), "GET", undefined, signal);
export const updateProfile = (uid: string, fields: Partial<PublicProfile>) =>
  userRequest<PublicProfile>(encodeURIComponent(uid), "PUT", fields);
