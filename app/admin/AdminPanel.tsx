"use client";

import Link from "next/link";
import { useState } from "react";
import { useCurrentUser } from "../../components/CurrentUser";
import { ApiError } from "../../services/api";
import { changeRole, deleteUser, getAdminUsers, type AdminUser } from "../../services/admin";
import { AdminReviews } from "./AdminReviews";

const roleNames = { MEMBER: "Member", CURATOR: "Curator", ADMIN: "Admin" };

export function AdminPanel({ initialUsers }: { initialUsers: AdminUser[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [tab, setTab] = useState<"users" | "reviews">("users");
  const [confirmation, setConfirmation] = useState<AdminUser>();
  const [busy, setBusy] = useState<string>();
  const [message, setMessage] = useState<{ text: string; error: boolean }>();
  const { user, refresh } = useCurrentUser();

  async function saveRole(account: AdminUser, role: "MEMBER" | "CURATOR") {
    if (role === account.role) return;
    setBusy(account._id);
    setMessage(undefined);
    try {
      const updated = await changeRole(account._id, role);
      setUsers((current) => current.map((item) => item._id === updated._id ? updated : item));
      setMessage({ text: `@${account.username} is now a ${roleNames[role]}.`, error: false });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
      setMessage({ text: error instanceof Error ? error.message : "Could not change this role.", error: true });
    } finally {
      setBusy(undefined);
    }
  }

  async function confirmDelete(account: AdminUser) {
    setBusy(account._id);
    setMessage(undefined);
    try {
      await deleteUser(account._id);
      setUsers((current) => current.filter((item) => item._id !== account._id));
      setMessage({ text: `@${account.username} was deleted.`, error: false });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
      await getAdminUsers().then(setUsers).catch(() => undefined);
      setMessage({ text: error instanceof Error ? error.message : "Could not delete this user. Try again.", error: true });
    } finally {
      setConfirmation(undefined);
      setBusy(undefined);
    }
  }

  return (
    <div className="profile-layout">
      <section className="profile-panel">
        <h1>Moderation</h1>
        <div className="admin-switch" aria-label="Moderation sections">
          <button type="button" className="text-button" aria-pressed={tab === "users"} onClick={() => setTab("users")}>Users</button>
          <button type="button" className="text-button" aria-pressed={tab === "reviews"} onClick={() => setTab("reviews")}>Reviews</button>
        </div>
        {tab === "users" ? (
          <section aria-label="Manage users">
            {message && <p className={message.error ? "error" : undefined} role={message.error ? "alert" : "status"}>{message.text}</p>}
            {confirmation && (
              <section className="admin-confirmation" aria-label="Confirm user deletion">
                <p>Delete @{confirmation.username} and their associated data?</p>
                <button type="button" className="danger" disabled={!!busy} onClick={() => confirmDelete(confirmation)}>Confirm deletion</button>
                <button type="button" className="text-button" disabled={!!busy} onClick={() => setConfirmation(undefined)}>Cancel</button>
              </section>
            )}
            <div className="admin-users-wrap">
              <table className="admin-users">
                <thead><tr><th scope="col">Username</th><th scope="col">Role</th><th scope="col">Action</th></tr></thead>
                <tbody>
                  {users.map((account) => (
                    <tr key={account._id}>
                      <th scope="row">
                        {account.status === "active" ? <Link href={`/profile/${account._id}`}>@{account.username}</Link> : (
                          <span>@{account.username} <small>(Deleting)</small></span>
                        )}
                      </th>
                      <td>{account.role === "ADMIN" || account.status === "deleting" ? roleNames[account.role] : (
                        <select aria-label={`Role for ${account.username}`} value={account.role} disabled={!!busy}
                          onChange={(event) => saveRole(account, event.target.value as "MEMBER" | "CURATOR")}>
                          <option value="MEMBER">Member</option>
                          <option value="CURATOR">Curator</option>
                        </select>
                      )}</td>
                      <td><button type="button" className="text-button" disabled={!!busy || !user || account._id === user._id}
                        aria-label={`Delete ${account.username}`} onClick={() => { setMessage(undefined); setConfirmation(account); }}>
                        {account.status === "deleting" ? "Retry delete" : "Delete"}
                      </button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : <AdminReviews />}
      </section>
    </div>
  );
}
