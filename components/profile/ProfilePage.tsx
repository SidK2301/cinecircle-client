"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "../../services/api";
import { getProfile, type PublicProfile } from "../../services/users";
import { formatDate } from "../../utils/format";
import { useCurrentUser } from "../CurrentUser";
import { UserLists } from "../UserLists";
import { UserReviews } from "../UserReviews";
import { UserWatchlist } from "../UserWatchlist";
import { ProfileFollows } from "./ProfileFollows";
import { ProfileEditor } from "./ProfileEditor";

const roleNames = { MEMBER: "Member", CURATOR: "Curator", ADMIN: "Admin" };

type ProfileState =
  | { uid: string; profile: PublicProfile }
  | { uid: string; error: string; missing: boolean };

export function ProfilePage({ uid, editing = false }: { uid?: string; editing?: boolean }) {
  const { user, loading } = useCurrentUser();
  const profileId = editing ? user?._id : uid;
  const [result, setResult] = useState<ProfileState>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!profileId) return;
    const controller = new AbortController();
    getProfile(profileId, controller.signal).then(
      (profile) => { if (!controller.signal.aborted) setResult({ uid: profileId, profile }); },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          uid: profileId,
          error: error instanceof Error ? error.message : "Could not load this profile.",
          missing: error instanceof ApiError && error.status === 404
        });
      }
    );
    return () => controller.abort();
  }, [profileId, attempt, user?._id]);

  if (editing && !loading && !user) {
    return (
      <section className="profile-panel">
        <h1>My profile</h1>
        <p><Link href="/login?next=%2Fprofile">Sign in</Link> to view and edit your profile.</p>
      </section>
    );
  }

  if (!result || result.uid !== profileId || (editing && loading)) {
    return <p role="status">Loading profile…</p>;
  }
  if ("error" in result) {
    return (
      <section className="profile-panel">
        <h1>{result.missing ? "Profile not found" : "Profile unavailable"}</h1>
        <p role="alert">{result.error}</p>
        {result.missing ? <Link href="/">Back to Home</Link> : (
          <button className="primary" onClick={() => { setResult(undefined); setAttempt(attempt + 1); }}>Try again</button>
        )}
      </section>
    );
  }

  const { profile } = result;
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  return (
    <div className="profile-layout">
      <section className="profile-panel">
        <p className="profile-meta">{roleNames[profile.role]} · Joined {formatDate(profile.createdAt)}</p>
        <h1>{editing ? "My profile" : fullName || profile.username}</h1>
        <p className="profile-meta">@{profile.username}</p>
        {profile.bio && <p className="profile-copy">{profile.bio}</p>}
        {profile.specialty && <p className="profile-copy">Specialty · {profile.specialty}</p>}
        {!!profile.favoriteGenres?.length && <p className="profile-copy">Favorite genres · {profile.favoriteGenres.join(", ")}</p>}
        {editing ? <Link href={`/profile/${profile._id}`}>View public profile</Link> : (
          user?._id === profile._id && <Link href="/profile">Edit my profile</Link>
        )}
      </section>
      {editing && <ProfileEditor key={profile._id} profile={profile} update={(updated) => setResult({ uid: profile._id, profile: updated })} />}
      <ProfileFollows key={profile._id} uid={profile._id} />
      <div className="profile-sections">
        <UserReviews uid={profile._id} />
        <UserWatchlist uid={profile._id} />
        <UserLists uid={profile._id} />
      </div>
    </div>
  );
}
