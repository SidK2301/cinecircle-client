"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signout } from "../services/users";
import { useCurrentUser } from "./CurrentUser";

export function Nav() {
  const { user, loading, refresh } = useCurrentUser();
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSignout() {
    setError("");
    try {
      await signout();
      await refresh();
      router.replace("/");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not sign out. Try again.");
    }
  }

  const isMemberOrCurator = user && (user.role === "MEMBER" || user.role === "CURATOR");
  const isCurator = user && user.role === "CURATOR";
  const isAdmin = user && user.role === "ADMIN";

  return (
    <header>
      <nav aria-label="Main navigation">
        <Link className="brand" href="/">CineCircle</Link>
        <Link href="/search">Search</Link>
        {!loading && (user ? (
          <>
            {isMemberOrCurator && <Link href="/watchlist">My Watchlist</Link>}
            {isMemberOrCurator && <Link href="/reviews/me">My Reviews</Link>}
            {isCurator && <Link href="/lists/manage">Manage Lists</Link>}
            {isAdmin && <Link href="/admin">Moderation</Link>}
            <Link className="account" href="/profile">Profile ({user.username})</Link>
            <button className="text-button" type="button" onClick={handleSignout}>Sign out</button>
          </>
        ) : (
          <>
            <Link href="/login">Sign in</Link>
            <Link href="/register">Register</Link>
          </>
        ))}
      </nav>
      {error && <p role="alert">{error}</p>}
    </header>
  );
}