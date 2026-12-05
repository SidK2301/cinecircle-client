"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "../../services/api";
import { getFollowers, getFollowing, setFollow } from "../../services/follows";
import type { SessionUser } from "../../services/users";
import { useCurrentUser } from "../CurrentUser";

function PeopleList({ title, people, empty }: { title: string; people: SessionUser[]; empty: string }) {
  return (
    <section className="profile-panel">
      <h2>{title} ({people.length})</h2>
      {people.length ? (
        <ul className="profile-people">
          {people.map((person) => (
            <li key={person._id}>
              <Link href={`/profile/${person._id}`}>@{person.username}</Link>
            </li>
          ))}
        </ul>
      ) : <p>{empty}</p>}
    </section>
  );
}

export function ProfileFollows({ uid }: { uid: string }) {
  const { user, loading, refresh } = useCurrentUser();
  const [lists, setLists] = useState<{ followers: SessionUser[]; following: SessionUser[] }>();
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const isFollowing = lists?.followers.some((person) => person._id === user?._id) ?? false;
  const returnLink = `/login?next=${encodeURIComponent(`/profile/${uid}`)}`;

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getFollowers(uid, controller.signal), getFollowing(uid, controller.signal)]).then(
      ([followers, following]) => {
        if (!controller.signal.aborted) setLists({ followers, following });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "Could not load follow lists.");
      }
    );
    return () => controller.abort();
  }, [uid, attempt]);

  async function toggle() {
    if (!user) return;
    setBusy(true);
    setActionError("");
    try {
      await setFollow(uid, !isFollowing);
      const followers = await getFollowers(uid);
      setLists((current) => current && { ...current, followers });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
      setActionError(error instanceof Error ? error.message : "Could not update this follow.");
    } finally {
      setBusy(false);
    }
  }

  if (loadError) {
    return (
      <section className="profile-panel">
        <h2>Follows</h2>
        <p role="alert">{loadError}</p>
        <button className="primary" onClick={() => { setLoadError(""); setAttempt(attempt + 1); }}>Try again</button>
      </section>
    );
  }
  if (!lists) return <p role="status">Loading follows…</p>;

  return (
    <div className="profile-follow">
      {!loading && (!user ? (
        <Link className="primary profile-action" href={returnLink}>Sign in to follow</Link>
      ) : user._id !== uid && (
        <button className="primary profile-action" type="button" disabled={busy} onClick={toggle}>
          {busy ? "Updating…" : isFollowing ? "Unfollow" : "Follow"}
        </button>
      ))}
      {actionError && <p className="error" role="alert">{actionError}</p>}
      <div className="profile-sections">
        <PeopleList title="Followers" people={lists.followers} empty="No followers yet." />
        <PeopleList title="Following" people={lists.following} empty="No accounts followed yet." />
      </div>
    </div>
  );
}
