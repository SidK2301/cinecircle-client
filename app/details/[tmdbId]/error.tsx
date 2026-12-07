"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "../../../components/movies/details.module.css";

// Last-resort fallback for unexpected errors. TMDB failures and unknown IDs are handled by the page.
export default function DetailsError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <section className={styles.page}>
      <div className={styles.panel} role="alert">
        <h1>Something went wrong</h1>
        <p>This movie page couldn’t be shown. Try again, or search for another movie.</p>
        <div className={styles.actions}>
          <button className="primary" type="button" onClick={() => retry()}>Try again</button>
          <Link href="/search">Search movies</Link>
        </div>
      </div>
    </section>
  );
}
