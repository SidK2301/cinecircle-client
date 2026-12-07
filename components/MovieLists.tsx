"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getListsForMovie, type RecommendationList } from "../services/lists";

export function MovieLists({ movieId }: { movieId: string }) {
  const [lists, setLists] = useState<RecommendationList[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getListsForMovie(movieId)
      .then(setLists)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Could not load lists for this movie.");
        }
      });
    return () => controller.abort();
  }, [movieId]);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (lists.length === 0) return null;

  return (
    <section>
      <h2>Featured In</h2>
      <ul>
        {lists.map((list) => (
          <li key={list._id}>
            <Link href={`/lists/${list._id}`}>{list.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
