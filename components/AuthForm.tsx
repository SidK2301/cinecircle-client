"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signin, signup, type Role } from "../services/users";
import { safeNext } from "../utils/safeNext";
import { useCurrentUser } from "./CurrentUser";

export function AuthForm({ register = false }: { register?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { refresh } = useCurrentUser();
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = String(data.get("username"));
    const password = String(data.get("password"));
    setError("");
    setBusy(true);

    try {
      if (register) {
        await signup(username, password, data.get("role") as Exclude<Role, "ADMIN">);
      } else {
        await signin(username, password);
      }
      await refresh();
      router.replace(safeNext(new URLSearchParams(window.location.search).get("next")));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <h1>{register ? "Create an account" : "Sign in"}</h1>
      <form onSubmit={submit}>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" placeholder="Your username" autoComplete="username"
          pattern={register ? "[A-Za-z0-9_]{3,32}" : undefined} required />
        <label htmlFor="password">Password</label>
        <div className="password">
          <input id="password" name="password" placeholder={register ? "At least 8 characters" : "Your password"}
            autoComplete={register ? "new-password" : "current-password"} type={visible ? "text" : "password"}
            minLength={register ? 8 : undefined} required />
          <button type="button" className="text-button" aria-controls="password" onClick={() => setVisible(!visible)}>
            {visible ? "Hide" : "Show"}
          </button>
        </div>
        {register && (
          <fieldset>
            <legend>Account role</legend>
            <label><input name="role" type="radio" value="MEMBER" defaultChecked /> Member</label>
            <label><input name="role" type="radio" value="CURATOR" /> Curator</label>
          </fieldset>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" type="submit" disabled={busy}>
          {busy ? "Working…" : register ? "Create account" : "Sign in"}
        </button>
      </form>
      <Link href={register ? "/login" : "/register"}>{register ? "Already registered? Sign in" : "Create an account"}</Link>
    </section>
  );
}
