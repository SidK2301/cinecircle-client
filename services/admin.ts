import { apiRequest } from "./api";
import type { Role, SessionUser } from "./users";

export type AdminUser = SessionUser & { status: "active" | "deleting" };

export const getAdminUsers = () => apiRequest<AdminUser[]>("admin/users");
export const changeRole = (uid: string, role: Exclude<Role, "ADMIN">) =>
  apiRequest<AdminUser>(`admin/users/${encodeURIComponent(uid)}/role`, "PUT", { role });
export const deleteUser = (uid: string) =>
  apiRequest<void>(`admin/users/${encodeURIComponent(uid)}`, "DELETE");
