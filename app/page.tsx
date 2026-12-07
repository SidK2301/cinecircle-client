"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCurrentUser } from "../components/CurrentUser";
import { getRecentFeed, type RecentFeed } from "../services/feed";
import { formatDate, formatRating } from "../utils/format";

export default function Home() {
  const { user, loading: userLoading } = useCurrentUser();
  const [feed, setFeed] = useState<RecentFeed | null>(null);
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

  return (
    <section className="landing">
      <h1>CineCircle</h1>
      <p>Discover movies, share reviews, and build a watchlist.</p>

      {!userLoading && user && (
        <p>
          Welcome back, {user.firstName || user.username}.{" "}
          <Link href="/reviews/me">View your reviews</Link>
        </p>
      )}

      {error && <p role="alert">{error}</p>}

      {feed && (
        <>
          <section>
            <h2>Recent Reviews</h2>
            {feed.reviews.length === 0 ? (
              <p>No reviews yet. Be the first to write one.</p>
            ) : (
              <ul>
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
            <ul>
              {feed.newestMembers.map((member) => (
                <li key={member._id}>
                  <Link href={`/profile/${member._id}`}>{member.username}</Link> ({member.role})
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </section>
  );
}
