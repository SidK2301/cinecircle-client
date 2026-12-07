import Link from "next/link";
import type { ReactNode } from "react";
import { releaseYear, tmdbImage } from "../../services/tmdbImages";
import styles from "./movies.module.css";

export type CardRating = { average: number; count: number };

export type MovieCardData = {
  id: string;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
};

/**
 * criteria, when given, lets Details link back to these search results.
 * rating, when given, shows the CineCircle average; null shows "No reviews".
 */
export function MovieCard({ movie, criteria, rating, children }: {
  movie: MovieCardData; criteria?: string; rating?: CardRating | null; children?: ReactNode;
}) {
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
        <span className={styles.cardMeta}>
          <span>{year ?? "Release date unknown"}</span>
          {rating !== undefined && (rating
            ? <span className={styles.cardRating} aria-label={`CineCircle average ${rating.average.toFixed(1)} out of 10 from ${rating.count} ${rating.count === 1 ? "review" : "reviews"}`}>
                ★ {rating.average.toFixed(1)} <span className={styles.cardCount}>({rating.count})</span>
              </span>
            : <span className={styles.cardCount}>No reviews</span>)}
        </span>
        {children}
      </span>
    </Link>
  );
}

/** ratings, when given, adds the CineCircle average to every card (movies without reviews say so). */
export function MovieGrid({ movies, label, criteria, ratings }: {
  movies: MovieCardData[]; label: string; criteria?: string; ratings?: Record<string, CardRating>;
}) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {movies.map((movie) => <li key={movie.id}><MovieCard movie={movie} criteria={criteria} rating={ratings ? ratings[movie.id] ?? null : undefined} /></li>)}
    </ul>
  );
}
