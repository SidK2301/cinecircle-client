import Link from "next/link";
import styles from "../../../components/movies/details.module.css";

export default function MovieNotFound() {
  return (
    <section className={styles.page}>
      <div className={styles.panel}>
        <h1>Movie not found</h1>
        <p>We couldn’t find a movie at this address. It may have been removed from the movie database, or the link may be wrong.</p>
        <Link href="/search">Search for a movie</Link>
      </div>
    </section>
  );
}
