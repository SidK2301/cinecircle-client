"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../../services/api";
import {
  averageRating, createReview, deleteReview, getMovieReviews, updateReview, type Review, type ReviewInput
} from "../../services/reviews";
import { formatDate } from "../../utils/format";
import { useCurrentUser } from "../CurrentUser";
import { ReviewForm } from "./ReviewForm";
import styles from "./reviews.module.css";

export function MovieReviews({ movieId }: { movieId: string }) {
  const { user, loading: userLoading, refresh } = useCurrentUser();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const [reviews, setReviews] = useState<Review[]>();
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [confirmingId, setConfirmingId] = useState("");
  const [actionError, setActionError] = useState("");

  const reload = useCallback(async () => setReviews(await getMovieReviews(movieId)), [movieId]);

  useEffect(() => {
    const controller = new AbortController();
    getMovieReviews(movieId, controller.signal).then(
      (list) => { if (!controller.signal.aborted) setReviews(list); },
      (error: unknown) => {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "Could not load reviews.");
      }
    );
    return () => controller.abort();
  }, [movieId, attempt]);

  const signInHref = `/login?next=${encodeURIComponent(`${pathname}${query ? `?${query}` : ""}`)}`;
  const mine = user && reviews?.find((review) => review.userId === user._id);
  const average = reviews && averageRating(reviews);

  // A 401 means the session ended; refresh it so the page shows the sign-in link.
  async function handle<T>(action: () => Promise<T>) {
    try {
      return await action();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
      if (error instanceof ApiError && error.status === 409) await reload().catch(() => undefined);
      throw error;
    }
  }

  async function create(input: ReviewInput) {
    await handle(() => createReview(movieId, input));
    await reload();
  }

  async function save(review: Review, input: ReviewInput) {
    await handle(() => updateReview(review._id, input));
    await reload();
    setEditing(false);
  }

  async function remove(review: Review) {
    setActionError("");
    try {
      await handle(() => deleteReview(review._id));
      setConfirmingId("");
      setEditing(false);
      await reload();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not delete the review.");
    }
  }

  return (
    <section className="profile-panel" aria-labelledby="reviews-heading">
      <div className={styles.header}>
        <h2 id="reviews-heading">Reviews{reviews ? ` (${reviews.length})` : ""}</h2>
        {average !== null && average !== undefined && (
          <p className={styles.average}>Average <strong>{average.toFixed(1)} / 10</strong></p>
        )}
      </div>

      {!userLoading && !user && (
        <Link className={`primary ${styles.signin}`} href={signInHref}>Sign in to write a review</Link>
      )}
      {user && reviews && !mine && (
        <ReviewForm heading="Write a review" submitLabel="Post review" onSubmit={create} />
      )}
      {mine && editing && (
        <ReviewForm heading="Edit your review" submitLabel="Save changes" initial={{ rating: mine.rating, text: mine.text }}
          onSubmit={(input) => save(mine, input)} onCancel={() => setEditing(false)} />
      )}

      {loadError ? (
        <div role="alert">
          <p className="error">{loadError}</p>
          <button className="primary" type="button" onClick={() => { setLoadError(""); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      ) : !reviews ? (
        <p role="status" className={styles.muted}>Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className={styles.muted}>No one has reviewed this movie on CineCircle yet.{user ? " Be the first!" : ""}</p>
      ) : (
        <ul className={styles.list}>
          {reviews.map((review) => {
            const own = review.userId === user?._id;
            const canModerate = own || user?.role === "ADMIN";
            const edited = review.updatedAt !== review.createdAt;
            return (
              <li key={review._id} className={`${styles.review} ${own ? styles.own : ""}`}>
                <div className={styles.reviewHead}>
                  {review.author
                    ? <Link className={styles.author} href={`/profile/${encodeURIComponent(review.author._id)}`}>@{review.author.username}</Link>
                    : <span className={styles.author}>Former member</span>}
                  <span className={styles.date}>
                    {formatDate(review.createdAt)}{edited && ` · edited ${formatDate(review.updatedAt)}`}
                  </span>
                  <span className={styles.rating} aria-label={`Rated ${review.rating} out of 10`}>{review.rating} / 10</span>
                </div>
                <p className={styles.text}>{review.text}</p>

                {canModerate && confirmingId !== review._id && !(own && editing) && (
                  <div className={styles.actions}>
                    {own && <button className="text-button" type="button" onClick={() => setEditing(true)}>Edit</button>}
                    <button className="text-button" type="button" onClick={() => { setActionError(""); setConfirmingId(review._id); }}>
                      {own ? "Delete" : "Delete (moderator)"}
                    </button>
                  </div>
                )}
                {confirmingId === review._id && (
                  <div className={styles.confirm} role="alertdialog" aria-label="Confirm delete">
                    <p>{own ? "Delete your review? This can’t be undone." : `Delete @${review.author?.username ?? "this user"}’s review? This can’t be undone.`}</p>
                    {actionError && <p className="error" role="alert">{actionError}</p>}
                    <div className={styles.actions}>
                      <button className="danger" type="button" onClick={() => remove(review)}>Delete review</button>
                      <button className={styles.cancel} type="button" onClick={() => setConfirmingId("")}>Cancel</button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
