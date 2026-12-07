"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCurrentUser } from "../../components/CurrentUser";
import styles from "../../components/reviews/reviews.module.css";
import { ApiError } from "../../services/api";
import { deleteReview, getAdminReviews, type AdminReview } from "../../services/reviews";
import { releaseYear } from "../../services/tmdbImages";
import { formatDate } from "../../utils/format";

const roleNames = { MEMBER: "Member", CURATOR: "Curator", ADMIN: "Admin" };

function matches(review: AdminReview, query: string) {
  const fields = [review.author?.username, review.movie?.title, review.text];
  return fields.some((field) => field?.toLowerCase().includes(query));
}

export function AdminReviews() {
  const { refresh } = useCurrentUser();
  const [reviews, setReviews] = useState<AdminReview[]>();
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [confirmingId, setConfirmingId] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getAdminReviews(controller.signal).then(
      (list) => { if (!controller.signal.aborted) setReviews(list); },
      async (error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
        setLoadError(error instanceof Error ? error.message : "Could not load reviews.");
      }
    );
    return () => controller.abort();
  }, [attempt, refresh]);

  async function remove(review: AdminReview, label: string) {
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      await deleteReview(review._id);
    } catch (error) {
      // Already gone (deleted by its author or another admin): treat it as removed.
      if (!(error instanceof ApiError && error.status === 404)) {
        if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
        setActionError(error instanceof Error ? error.message : "Could not delete the review.");
        setBusy(false);
        return;
      }
    }
    setReviews((current) => current?.filter((item) => item._id !== review._id));
    setConfirmingId("");
    setBusy(false);
    setMessage(`Deleted ${label}.`);
  }

  if (loadError) {
    return (
      <section aria-label="Moderate reviews" role="alert">
        <p className="error">{loadError}</p>
        <button className="primary" type="button" onClick={() => { setLoadError(""); setAttempt(attempt + 1); }}>Try again</button>
      </section>
    );
  }
  if (!reviews) return <p role="status" className={styles.muted}>Loading reviews…</p>;

  const search = query.trim().toLowerCase();
  const shown = search ? reviews.filter((review) => matches(review, search)) : reviews;

  return (
    <section aria-label="Moderate reviews">
      <p className={styles.muted}>The newest {reviews.length === 200 ? "200 " : ""}reviews from every account. Deleting a review removes it everywhere and can’t be undone.</p>
      {message && <p className={styles.notice} role="status">{message}</p>}

      {reviews.length === 0 ? (
        <p className={styles.muted}>No one has written a review yet.</p>
      ) : (
        <>
          <label className={styles.filter}>
            Filter by username, movie or text
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <p className={styles.muted} aria-live="polite">
            {search ? `${shown.length} of ${reviews.length} reviews match.` : `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}.`}
          </p>
          <ul className={`${styles.list} ${styles.spaced}`} aria-label="Reviews">
            {shown.map((review) => {
              const author = review.author;
              const title = review.movie?.title ?? "Unknown movie";
              const year = releaseYear(review.movie?.releaseDate);
              const label = `${author ? `@${author.username}’s` : "this"} review of ${title}`;
              return (
                <li key={review._id} className={styles.review}>
                  <div className={styles.reviewHead}>
                    {author && author.status === "active"
                      ? <Link className={styles.author} href={`/profile/${encodeURIComponent(author._id)}`}>@{author.username}</Link>
                      : <span className={styles.author}>{author ? `@${author.username}` : "Deleted account"}</span>}
                    {author && <span className={styles.badge}>{author.status === "deleting" ? "Being deleted" : roleNames[author.role]}</span>}
                    <span className={styles.date}>{formatDate(review.createdAt)}</span>
                    <span className={styles.rating} aria-label={`Rated ${review.rating} out of 10`}>{review.rating} / 10</span>
                  </div>
                  <Link className={`${styles.movieLink} ${styles.block}`} href={`/details/${encodeURIComponent(review.movieId)}`}>
                    {title}{year && <span className={styles.movieYear}> ({year})</span>}
                  </Link>
                  <p className={styles.text}>{review.text}</p>

                  {confirmingId === review._id ? (
                    <div className={styles.confirm} role="alertdialog" aria-label="Confirm delete">
                      <p>Delete {label}? This can’t be undone.</p>
                      {actionError && <p className="error" role="alert">{actionError}</p>}
                      <div className={styles.actions}>
                        <button className="danger" type="button" disabled={busy} onClick={() => remove(review, label)}>Delete review</button>
                        <button className={styles.cancel} type="button" disabled={busy} onClick={() => setConfirmingId("")}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.actions}>
                      <button className="text-button" type="button" aria-label={`Delete ${label}`}
                        onClick={() => { setActionError(""); setMessage(""); setConfirmingId(review._id); }}>Delete</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {search && shown.length === 0 && <p className={styles.muted}>No reviews match “{query.trim()}”.</p>}
        </>
      )}
    </section>
  );
}
