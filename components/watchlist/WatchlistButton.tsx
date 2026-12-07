"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "../../services/api";
import { addToWatchlist, canUseWatchlist, getWatchlist, removeFromWatchlist } from "../../services/watchlist";
import { useCurrentUser } from "../CurrentUser";
import styles from "./watchlist.module.css";

export function WatchlistButton({ movieId }: { movieId: string }) {
  const { user, loading, refresh } = useCurrentUser();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const [saved, setSaved] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const uid = user && canUseWatchlist(user.role) ? user._id : null;

  useEffect(() => {
    if (!uid) return;
    const controller = new AbortController();
    setSaved(undefined);
    getWatchlist(uid, controller.signal).then(
      (items) => { if (!controller.signal.aborted) setSaved(items.some((item) => item.movieId === movieId)); },
      () => { if (!controller.signal.aborted) setSaved(false); }
    );
    return () => controller.abort();
  }, [uid, movieId]);

  if (loading) return null;
  if (!user) {
    const next = `${pathname}${query ? `?${query}` : ""}`;
    return <Link className={`primary ${styles.signin}`} href={`/login?next=${encodeURIComponent(next)}`}>Sign in to add to your watchlist</Link>;
  }
  if (!uid) return null; // Admins don't keep a watchlist.
  if (saved === undefined) return <p role="status">Checking your watchlist…</p>;

  async function toggle() {
    if (!uid) return;
    setBusy(true);
    setError("");
    try {
      if (saved) await removeFromWatchlist(uid, movieId);
      else await addToWatchlist(uid, movieId);
      setSaved(!saved);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) await refresh().catch(() => undefined);
      setError(caught instanceof Error ? caught.message : "Could not update your watchlist.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <button className={saved ? styles.saved : `primary ${styles.button}`} type="button" aria-pressed={saved}
        onClick={toggle} disabled={busy}>
        {busy ? "Saving…" : saved ? "✓ In your watchlist · Remove" : "+ Add to watchlist"}
      </button>
      {saved && <Link href="/watchlist">View my watchlist</Link>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
