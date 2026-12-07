import Link from "next/link";
import type { ReactNode } from "react";
import { releaseYear, tmdbImage } from "../../services/tmdbImages";
import styles from "./movies.module.css";

export type MovieCardData = {
  id: string;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
};

/** criteria, when given, lets Details link back to these search results. */
export function MovieCard({ movie, criteria, children }: { movie: MovieCardData; criteria?: string; children?: ReactNode }) {
  const poster = tmdbImage(movie.posterPath, "w342");
  const year = releaseYear(movie.releaseDate);
  const href = `/details/${encodeURIComponent(movie.id)}${criteria ? `?${new URLSearchParams({ criteria })}` : ""}`;
  return (
    <Link className={styles.card} href={href}>
      {poster
        ? <img className={styles.poster} src={poster} alt={`Poster for ${movie.title}`} width={342} height={513} loading="lazy" />
        : <span className={styles.noPoster} aria-hidden="true">No poster</span>}
      <span className={styles.cardBody}>
        <span className={styles.cardTitle}>{movie.title}</span>
        <span className={styles.cardMeta}>{year ?? "Release date unknown"}</span>
        {children}
      </span>
    </Link>
  );
}

export function MovieGrid({ movies, label, criteria }: { movies: MovieCardData[]; label: string; criteria?: string }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {movies.map((movie) => <li key={movie.id}><MovieCard movie={movie} criteria={criteria} /></li>)}
    </ul>
  );
}
