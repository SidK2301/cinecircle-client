"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getUserReviews, type Review } from "../services/reviews";
import { releaseYear, tmdbImage } from "../services/tmdbImages";
import { formatDate } from "../utils/format";
import styles from "./reviews/reviews.module.css";

const SNIPPET_LENGTH = 240;

function snippet(text: string) {
  return text.length > SNIPPET_LENGTH ? `${text.slice(0, SNIPPET_LENGTH).trimEnd()}…` : text;
}

export function UserReviews({ uid }: { uid: string }) {
  const [reviews, setReviews] = useState<Review[]>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setReviews(undefined);
    getUserReviews(uid, controller.signal).then(
      (list) => { if (!controller.signal.aborted) setReviews(list); },
      (caught: unknown) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "Could not load reviews.");
      }
    );
    return () => controller.abort();
  }, [uid, attempt]);

  return (
    <section className="profile-panel" aria-labelledby={`reviews-${uid}`}>
      <h2 id={`reviews-${uid}`}>Reviews{reviews ? ` (${reviews.length})` : ""}</h2>
      {error ? (
        <div role="alert">
          <p className="error">{error}</p>
          <button className="primary" type="button" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      ) : !reviews ? (
        <p role="status" className={styles.muted}>Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className={styles.muted}>No reviews yet.</p>
      ) : (
        <ul className={styles.list}>
          {reviews.map((review) => {
            const movie = review.movie;
            const href = `/details/${encodeURIComponent(review.movieId)}`;
            const poster = tmdbImage(movie?.posterPath, "w154");
            const year = releaseYear(movie?.releaseDate);
            const title = movie?.title ?? "Unknown movie";
            return (
              <li key={review._id} className={`${styles.review} ${styles.userReview}`}>
                <Link className={styles.thumbLink} href={href} aria-hidden="true" tabIndex={-1}>
                  {poster
                    ? <img className={styles.thumb} src={poster} alt="" width={154} height={231} loading="lazy" />
                    : <span className={styles.noThumb}>No poster</span>}
                </Link>
                <div>
                  <div className={styles.reviewHead}>
                    <Link className={styles.movieLink} href={href}>
                      {title}{year && <span className={styles.movieYear}> ({year})</span>}
                    </Link>
                    <span className={styles.rating} aria-label={`Rated ${review.rating} out of 10`}>{review.rating} / 10</span>
                  </div>
                  <span className={styles.date}>{formatDate(review.createdAt)}</span>
                  <p className={styles.text}>{snippet(review.text)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
