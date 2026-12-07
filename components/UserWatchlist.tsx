"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { releaseYear, tmdbImage } from "../services/tmdbImages";
import { getWatchlist, type WatchlistItem } from "../services/watchlist";
import { formatDate } from "../utils/format";
import styles from "./reviews/reviews.module.css";

export function UserWatchlist({ uid }: { uid: string }) {
  const [items, setItems] = useState<WatchlistItem[]>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setItems(undefined);
    getWatchlist(uid, controller.signal).then(
      (list) => { if (!controller.signal.aborted) setItems(list); },
      (caught: unknown) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "Could not load the watchlist.");
      }
    );
    return () => controller.abort();
  }, [uid, attempt]);

  return (
    <section className="profile-panel" aria-labelledby={`watchlist-${uid}`}>
      <h2 id={`watchlist-${uid}`}>Watchlist{items ? ` (${items.length})` : ""}</h2>
      {error ? (
        <div role="alert">
          <p className="error">{error}</p>
          <button className="primary" type="button" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      ) : !items ? (
        <p role="status" className={styles.muted}>Loading watchlist…</p>
      ) : items.length === 0 ? (
        <p className={styles.muted}>No saved movies yet.</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => {
            const href = `/details/${encodeURIComponent(item.movieId)}`;
            const poster = tmdbImage(item.movie?.posterPath, "w154");
            const year = releaseYear(item.movie?.releaseDate);
            return (
              <li key={item.movieId} className={`${styles.review} ${styles.userReview}`}>
                <Link className={styles.thumbLink} href={href} aria-hidden="true" tabIndex={-1}>
                  {poster
                    ? <img className={styles.thumb} src={poster} alt="" width={154} height={231} loading="lazy" />
                    : <span className={styles.noThumb}>No poster</span>}
                </Link>
                <div>
                  <Link className={styles.movieLink} href={href}>
                    {item.movie?.title ?? "Unknown movie"}{year && <span className={styles.movieYear}> ({year})</span>}
                  </Link>
                  <span className={`${styles.date} ${styles.block}`}>Added {formatDate(item.addedAt)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
