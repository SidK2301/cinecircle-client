"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getList, type RecommendationList } from "../../../services/lists";
import { getProfile, type PublicProfile } from "../../../services/users";

export default function ListPage() {
  const params = useParams<{ listId: string }>();
  const [list, setList] = useState<RecommendationList | null>(null);
  const [curator, setCurator] = useState<PublicProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getList(params.listId)
      .then((data) => {
        setList(data);
        return getProfile(data.curator, controller.signal);
      })
      .then(setCurator)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Could not load this list.");
        }
      });
    return () => controller.abort();
  }, [params.listId]);

  if (error) return <p role="alert">{error}</p>;
  if (!list) return <p>Loading…</p>;

  return (
    <section>
      <h1>{list.title}</h1>
      {curator && (
        <p>
          Curated by <Link href={`/profile/${curator._id}`}>{curator.username}</Link>
        </p>
      )}
      <p>{list.description}</p>
      <ol>
        {[...list.items].sort((a, b) => a.order - b.order).map((item) => (
          <li key={item.movie}>
            <Link href={`/details/${item.movie}`}>Movie #{item.movie}</Link>
            {item.note && <p>{item.note}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
