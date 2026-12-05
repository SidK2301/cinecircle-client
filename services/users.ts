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

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function userRequest<T>(path: string, method = "GET", body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/users/${path}`, {
    method,
    signal,
    credentials: "include",
    cache: "no-store",
    ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data?.message ?? "Could not reach CineCircle. Try again.");
  }
  return response.status === 204 ? undefined as T : response.json();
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
