import styles from "../../components/movies/movies.module.css";

export default function SearchLoading() {
  return (
    <section className={styles.page} aria-busy="true">
      <h1>Search movies</h1>
      <p className={styles.summary} role="status">Searching the movie database…</p>
    </section>
  );
}
