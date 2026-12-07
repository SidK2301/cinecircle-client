"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "../../services/api";
import { deleteReview, getUserReviews, updateReview, type Review, type ReviewInput } from "../../services/reviews";
import { releaseYear, tmdbImage } from "../../services/tmdbImages";
import { canUseWatchlist } from "../../services/watchlist";
import { formatDate } from "../../utils/format";
import { useCurrentUser } from "../CurrentUser";
import { ReviewForm } from "./ReviewForm";
import styles from "./reviews.module.css";

export function MyReviews() {
  const { user, loading, refresh } = useCurrentUser();
  const [reviews, setReviews] = useState<Review[]>();
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [editingId, setEditingId] = useState("");
  const [confirmingId, setConfirmingId] = useState("");
  const [actionError, setActionError] = useState("");
  const [refreshNotice, setRefreshNotice] = useState("");
  // Members and Curators write reviews; the same roles keep a watchlist.
  const uid = user && canUseWatchlist(user.role) ? user._id : null;

  useEffect(() => {
    if (!uid) return;
    const controller = new AbortController();
    getUserReviews(uid, controller.signal).then(
      (list) => { if (!controller.signal.aborted) setReviews(list); },
      (error: unknown) => {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "Could not load your reviews.");
      }
    );
    return () => controller.abort();
  }, [uid, attempt]);

  if (loading) return <p role="status">Loading…</p>;
  if (!user) {
    return (
      <section className="profile-panel">
        <h1>My reviews</h1>
        <p><Link href="/login?next=%2Freviews%2Fme">Sign in</Link> to see and manage your reviews.</p>
      </section>
    );
  }
  if (!uid) {
    return (
      <section className="profile-panel">
        <h1>My reviews unavailable</h1>
        <p>This page is for Member and Curator accounts. Admins moderate reviews from the Moderation page.</p>
        <Link href="/admin">Go to Moderation</Link>
      </section>
    );
  }

  async function run<T>(action: () => Promise<T>) {
    try {
      return await action();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refresh().catch(() => undefined);
      throw error;
    }
  }

  // Saving and refreshing are separate steps: once the save succeeds, the page shows the server's
  // response; a failed refresh afterwards only shows a notice and never reports the save as failed.
  async function save(review: Review, input: ReviewInput) {
    const saved = await run(() => updateReview(review._id, input)); // errors show on the form
    setReviews((current) => current?.map((item) => item._id === saved._id ? { ...saved, movie: saved.movie ?? item.movie } : item));
    setEditingId("");
    try {
      setReviews(await getUserReviews(uid!));
      setRefreshNotice("");
    } catch {
      setRefreshNotice("Your change was saved, but your reviews couldn’t be refreshed. Reload the page to see the latest version.");
    }
  }

  async function remove(review: Review) {
    setActionError("");
    try {
      await run(() => deleteReview(review._id));
      setReviews((current) => current?.filter((item) => item._id !== review._id));
      setConfirmingId("");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not delete the review.");
    }
  }

  return (
    <section className="profile-layout">
      <div>
        <h1>My reviews{reviews ? ` (${reviews.length})` : ""}</h1>
        <p className={styles.muted}>Every review you’ve written, newest first. <Link href={`/profile/${user._id}`}>View my public profile</Link></p>
      </div>

      {refreshNotice && <p className={styles.notice} role="status">{refreshNotice}</p>}

      {loadError ? (
        <div className="profile-panel" role="alert">
          <p className="error">{loadError}</p>
          <button className="primary" type="button" onClick={() => { setLoadError(""); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      ) : !reviews ? (
        <p role="status">Loading your reviews…</p>
      ) : reviews.length === 0 ? (
        <div className="profile-panel">
          <h2>You haven’t written any reviews yet</h2>
          <p>Find a movie you’ve seen and share what you thought.</p>
          <Link href="/search">Search movies</Link>
        </div>
      ) : (
        <ul className={styles.list} aria-label="My reviews">
          {reviews.map((review) => {
            const href = `/details/${encodeURIComponent(review.movieId)}`;
            const poster = tmdbImage(review.movie?.posterPath, "w154");
            const year = releaseYear(review.movie?.releaseDate);
            const title = review.movie?.title ?? "Unknown movie";
            const edited = review.updatedAt !== review.createdAt;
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
                  <span className={styles.date}>
                    {formatDate(review.createdAt)}{edited && ` · edited ${formatDate(review.updatedAt)}`}
                  </span>

                  {editingId === review._id ? (
                    <div className={styles.inlineForm}>
                      <ReviewForm heading={`Edit your review of ${title}`} submitLabel="Save changes"
                        initial={{ rating: review.rating, text: review.text }}
                        onSubmit={(input) => save(review, input)} onCancel={() => setEditingId("")} />
                    </div>
                  ) : (
                    <>
                      <p className={styles.text}>{review.text}</p>
                      {confirmingId === review._id ? (
                        <div className={styles.confirm} role="alertdialog" aria-label="Confirm delete">
                          <p>Delete your review of {title}? This can’t be undone.</p>
                          {actionError && <p className="error" role="alert">{actionError}</p>}
                          <div className={styles.actions}>
                            <button className="danger" type="button" onClick={() => remove(review)}>Delete review</button>
                            <button className={styles.cancel} type="button" onClick={() => setConfirmingId("")}>Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div className={styles.actions}>
                          <button className="text-button" type="button" onClick={() => { setConfirmingId(""); setEditingId(review._id); }}
                            aria-label={`Edit your review of ${title}`}>Edit</button>
                          <button className="text-button" type="button" onClick={() => { setActionError(""); setEditingId(""); setConfirmingId(review._id); }}
                            aria-label={`Delete your review of ${title}`}>Delete</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
