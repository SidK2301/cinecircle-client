"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "../../components/movies/movies.module.css";

// Last-resort fallback for unexpected errors. Expected ones (TMDB down, no results) are handled by the page.
export default function SearchError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <section className={styles.page}>
      <h1>Search movies</h1>
      <div className={styles.notice} role="alert">
        <h2>Something went wrong</h2>
        <p>Search couldn’t be shown. Try again, or start a new search.</p>
        <div className={styles.errorActions}>
          <button className="primary" type="button" onClick={() => retry()}>Try again</button>
          <Link href="/search">New search</Link>
        </div>
      </div>
    </section>
  );
}
