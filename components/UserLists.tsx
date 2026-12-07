"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPublicListsForUser, type RecommendationList } from "../services/lists";

export function UserLists({ uid }: { uid: string }) {
  const [lists, setLists] = useState<RecommendationList[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPublicListsForUser(uid, controller.signal)
      .then(setLists)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Could not load lists.");
        }
      });
    return () => controller.abort();
  }, [uid]);

  return (
    <section className="profile-panel" aria-label="Recommendation lists" data-user-id={uid}>
      <h2>Recommendation lists</h2>
      {error && <p role="alert" className="error">{error}</p>}
      {lists.length === 0 ? (
        <p>Published recommendation lists will appear here.</p>
      ) : (
        <ul>
          {lists.map((list) => (
            <li key={list._id}>
              <Link href={`/lists/${list._id}`}>{list.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
