"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCurrentUser } from "./CurrentUser";
import { getRecentFeed, type RecentFeed } from "../services/feed";
import { getUserReviews, type Review } from "../services/reviews";
import { formatDate, formatRating } from "../utils/format";

export function HomeFeed() {
  const { user, loading: userLoading } = useCurrentUser();
  const [feed, setFeed] = useState<RecentFeed | null>(null);
  const [myReviews, setMyReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getRecentFeed(controller.signal)
      .then(setFeed)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Could not load the feed.");
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!user) {
      setMyReviews(null);
      return;
    }
    const controller = new AbortController();
    getUserReviews(user._id, controller.signal)
      .then((reviews) => setMyReviews(reviews.slice(0, 5)))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Could not load your reviews.");
        }
      });
    return () => controller.abort();
  }, [user]);

  return (
    <>
      {!userLoading && user && (
        <section className="profile-panel">
          <h2>Your Recent Reviews</h2>
          {myReviews === null ? (
            <p>Loading your reviews…</p>
          ) : myReviews.length === 0 ? (
            <p>
              You haven't written any reviews yet. <Link href="/search">Find a movie to review</Link>.
            </p>
          ) : (
            <ul className="feed-list">
              {myReviews.map((review) => (
                <li key={review._id}>
                  {review.movie && (
                    <Link href={`/details/${review.movieId}`}>{review.movie.title}</Link>
                  )}
                  {" — "}
                  {formatRating(review.rating)}
                  <small> ({formatDate(review.createdAt)})</small>
                </li>
              ))}
            </ul>
          )}
          <Link href="/reviews/me">View all your reviews</Link>
        </section>
      )}

      {error && <p role="alert" className="error">{error}</p>}

      {feed && (
        <>
          <section>
            <h2>Recent Reviews</h2>
            {feed.reviews.length === 0 ? (
              <p>No reviews yet. Be the first to write one.</p>
            ) : (
              <ul className="feed-list">
                {feed.reviews.map((review) => (
                  <li key={review._id}>
                    {review.movie && (
                      <Link href={`/details/${review.movieId}`}>{review.movie.title}</Link>
                    )}
                    {" — "}
                    {formatRating(review.rating)}
                    {review.author && (
                      <>
                        {" by "}
                        <Link href={`/profile/${review.author._id}`}>{review.author.username}</Link>
                      </>
                    )}
                    <p>{review.text}</p>
                    <small>{formatDate(review.createdAt)}</small>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2>Newest Members</h2>
            <ul className="feed-list">
              {feed.newestMembers.map((member) => (
                <li key={member._id}>
                  <Link href={`/profile/${member._id}`}>{member.username}</Link> ({member.role})
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
