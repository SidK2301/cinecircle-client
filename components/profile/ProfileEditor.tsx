"use client";

import { useState, type FormEvent } from "react";
import { updateProfile, type PublicProfile } from "../../services/users";
import { useCurrentUser } from "../CurrentUser";

export function ProfileEditor({ profile, update }: { profile: PublicProfile; update: (profile: PublicProfile) => void }) {
  const { refresh } = useCurrentUser();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean }>();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const fields: Partial<PublicProfile> = {
      firstName: text("firstName"), lastName: text("lastName"), email: text("email"), phone: text("phone")
    };
    if (profile.role === "CURATOR") {
      fields.specialty = text("specialty");
      fields.bio = text("bio");
    }
    if (profile.role === "MEMBER") {
      fields.favoriteGenres = Array.from(new Set(text("favoriteGenres").split(",").map((genre) => genre.trim()).filter(Boolean)));
    }

    setMessage(undefined);
    setSaving(true);
    try {
      const updated = await updateProfile(profile._id, fields);
      update(updated);
      setMessage({ text: "Profile saved.", error: false });
      await refresh().catch(() => undefined);
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Could not save your profile.", error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile-panel">
      <h2>Edit profile</h2>
      <form onSubmit={save}>
        <div className="profile-fields">
          <label>Username<input value={profile.username} readOnly autoComplete="username" /></label>
          <label>First name<input name="firstName" defaultValue={profile.firstName} placeholder="First name" autoComplete="given-name" maxLength={100} /></label>
          <label>Last name<input name="lastName" defaultValue={profile.lastName} placeholder="Last name" autoComplete="family-name" maxLength={100} /></label>
          <label>Email<input type="email" name="email" defaultValue={profile.email} placeholder="you@example.com" autoComplete="email" maxLength={254} /></label>
          <label>Phone<input type="tel" name="phone" defaultValue={profile.phone} placeholder="Phone number" autoComplete="tel" maxLength={40} /></label>
          {profile.role === "MEMBER" && (
            <label>Favorite genres<input name="favoriteGenres" defaultValue={profile.favoriteGenres?.join(", ")} placeholder="Drama, Mystery" maxLength={200} /></label>
          )}
          {profile.role === "CURATOR" && (
            <>
              <label>Specialty<input name="specialty" defaultValue={profile.specialty} placeholder="Favorite era or genre" maxLength={100} /></label>
              <label className="profile-field-wide">Bio<textarea name="bio" defaultValue={profile.bio} placeholder="Tell viewers about your taste in movies" rows={3} maxLength={1000} /></label>
            </>
          )}
        </div>
        <p className="profile-meta">Email and phone are visible only to you.</p>
        {message && <p className={message.error ? "error" : undefined} role={message.error ? "alert" : "status"}>{message.text}</p>}
        <button className="primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
      </form>
    </section>
  );
}
