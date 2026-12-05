import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { AdminPanel } from "./AdminPanel";
import type { AdminUser } from "../../services/admin";

export default async function AdminPage() {
  const authCookie = (await headers()).get("cookie")?.split(/;\s*/).find((cookie) => cookie.startsWith("cinecircle.sid="));
  if (!authCookie) redirect("/login?next=%2Fadmin");

  const apiOrigin = (process.env.API_ORIGIN || "http://localhost:4000").replace(/\/$/, "");
  const response = await fetch(`${apiOrigin}/api/admin/users`, {
    headers: { Cookie: authCookie },
    cache: "no-store"
  }).catch(() => undefined);

  if (response?.status === 401) redirect("/login?next=%2Fadmin");
  if (response?.status === 403) forbidden();
  if (!response?.ok) {
    return (
      <section className="profile-panel">
        <h1>Moderation unavailable</h1>
        <p role="alert">Could not load users. Refresh this page to try again.</p>
      </section>
    );
  }
  const users: AdminUser[] = await response.json();
  return <AdminPanel initialUsers={users} />;
}
