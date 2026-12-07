"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "../../services/api";
import { canUseWatchlist, getWatchlist, removeFromWatchlist, type WatchlistItem } from "../../services/watchlist";
import { formatDate } from "../../utils/format";
import { useCurrentUser } from "../CurrentUser";
import { MovieCard } from "../movies/MovieGrid";
import gridStyles from "../movies/movies.module.css";
import styles from "./watchlist.module.css";

export function MyWatchlist() {
  const { user, loading, refresh } = useCurrentUser();
  const [items, setItems] = useState<WatchlistItem[]>();
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [removing, setRemoving] = useState("");
  const [attempt, setAttempt] = useState(0);
  const uid = user && canUseWatchlist(user.role) ? user._id : null;

  useEffect(() => {
    if (!uid) return;
    const controller = new AbortController();
    getWatchlist(uid, controller.signal).then(
      (list) => { if (!controller.signal.aborted) setItems(list); },
      (error: unknown) => {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "Could not load your watchlist.");
      }
    );
    return () => controller.abort();
  }, [uid, attempt]);

  if (loading) return <p role="status">Loading…</p>;
  if (!user) {
    return (
      <section className={`profile-panel ${styles.notice}`}>
        <h1>My watchlist</h1>
        <p><Link href="/login?next=%2Fwatchlist">Sign in</Link> to see the movies you’ve saved.</p>
      </section>
    );
  }
  if (!uid) {
    return (
      <section className={`profile-panel ${styles.notice}`}>
        <h1>Watchlist unavailable</h1>
        <p>Watchlists are for Member and Curator accounts.</p>
        <Link href="/">Back to Home</Link>
      </section>
    );
  }

  async function remove(movieId: string) {
    if (!uid) return;
    setRemoving(movieId);
    setActionError("");
    try {
      await removeFromWatchlist(uid, movieId);
      setItems((current) => current?.filter((item) => item.movieId !== movieId));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
      setActionError(error instanceof Error ? error.message : "Could not remove the movie.");
    } finally {
      setRemoving("");
    }
  }

  return (
    <section className={styles.page}>
      <h1>My watchlist{items ? ` (${items.length})` : ""}</h1>
      <p className={styles.intro}>Movies you’ve saved to watch later, newest first.</p>
      {actionError && <p className="error" role="alert">{actionError}</p>}
      {loadError ? (
        <div role="alert">
          <p className="error">{loadError}</p>
          <button className="primary" type="button" onClick={() => { setLoadError(""); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      ) : !items ? (
        <p role="status">Loading your watchlist…</p>
      ) : items.length === 0 ? (
        <div className={`profile-panel ${styles.notice}`}>
          <h2>Your watchlist is empty</h2>
          <p>Find a movie and choose “Add to watchlist” on its page.</p>
          <Link href="/search">Search movies</Link>
        </div>
      ) : (
        <ul className={gridStyles.grid} aria-label="Saved movies">
          {items.map((item) => (
            <li key={item.movieId} className={styles.item}>
              <MovieCard movie={{
                id: item.movieId,
                title: item.movie?.title ?? "Unknown movie",
                posterPath: item.movie?.posterPath ?? null,
                releaseDate: item.movie?.releaseDate ?? null
              }} />
              <div className={styles.itemFooter}>
                <span className={styles.added}>Added {formatDate(item.addedAt)}</span>
                <button className={`text-button ${styles.remove}`} type="button" disabled={removing === item.movieId}
                  onClick={() => remove(item.movieId)} aria-label={`Remove ${item.movie?.title ?? "movie"} from watchlist`}>
                  {removing === item.movieId ? "Removing…" : "Remove"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
