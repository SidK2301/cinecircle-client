import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { MovieLists } from "../../../components/MovieLists";
import styles from "../../../components/movies/details.module.css";
import { MovieReviews } from "../../../components/reviews/MovieReviews";
import { WatchlistButton } from "../../../components/watchlist/WatchlistButton";
import { getMovieDetails, TmdbError } from "../../../services/tmdb";
import { releaseYear, tmdbImage } from "../../../services/tmdbImages";
import { formatDate } from "../../../utils/format";

type Params = Promise<{ tmdbId: string }>;
type SearchParams = Promise<{ criteria?: string | string[] }>;

// Shared by generateMetadata and the page so TMDB is asked once per request.
const loadMovie = cache(async (tmdbId: string) => {
  try {
    return { movie: await getMovieDetails(tmdbId), error: "" };
  } catch (caught) {
    return { movie: null, error: caught instanceof TmdbError ? caught.message : "Could not load this movie. Try again." };
  }
});

function formatRuntime(minutes: number | null) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

function backLink(criteria: string) {
  return criteria
    ? { href: `/search?${new URLSearchParams({ criteria })}`, label: `← Back to results for “${criteria}”` }
    : { href: "/search", label: "← Search movies" };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { tmdbId } = await params;
  const { movie } = await loadMovie(tmdbId);
  if (!movie) return { title: "Movie · CineCircle" };
  const year = releaseYear(movie.releaseDate);
  return { title: `${movie.title}${year ? ` (${year})` : ""} · CineCircle`, description: movie.overview.slice(0, 160) };
}

export default async function DetailsPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { tmdbId } = await params;
  const rawCriteria = (await searchParams).criteria;
  const criteria = ((Array.isArray(rawCriteria) ? rawCriteria[0] : rawCriteria) ?? "").trim().slice(0, 100);
  const back = backLink(criteria);
  const { movie, error } = await loadMovie(tmdbId);

  if (error) {
    return (
      <section className={styles.page}>
        <Link className={styles.back} href={back.href}>{back.label}</Link>
        <div className={styles.panel} role="alert">
          <h1>Movie details are unavailable</h1>
          <p className="error">{error}</p>
          <Link href={`/details/${encodeURIComponent(tmdbId)}${criteria ? `?${new URLSearchParams({ criteria })}` : ""}`}>Try again</Link>
        </div>
      </section>
    );
  }
  if (!movie) notFound();
  // TMDB accepts IDs like "0603"; send visitors to the one address each movie has.
  if (movie.id !== tmdbId) redirect(`/details/${movie.id}${criteria ? `?${new URLSearchParams({ criteria })}` : ""}`);

  const poster = tmdbImage(movie.posterPath, "w500");
  const year = releaseYear(movie.releaseDate);
  const runtime = formatRuntime(movie.runtime);

  return (
    <article className={styles.page}>
      <Link className={styles.back} href={back.href}>{back.label}</Link>

      <section className={styles.hero} aria-labelledby="movie-title">
        {poster
          ? <img className={styles.poster} src={poster} alt={`Poster for ${movie.title}`} width={500} height={750} />
          : <div className={styles.noPoster} aria-hidden="true">No poster</div>}
        <div className={styles.info}>
          <h1 id="movie-title" className={styles.title}>
            {movie.title} {year && <span className={styles.year}>({year})</span>}
          </h1>
          {movie.tagline && <p className={styles.tagline}>{movie.tagline}</p>}

          <dl className={styles.facts}>
            <div><dt>Release date</dt><dd>{movie.releaseDate ? formatDate(movie.releaseDate) : "Unknown"}</dd></div>
            <div><dt>Runtime</dt><dd>{runtime ?? "Unknown"}</dd></div>
          </dl>

          {movie.genres.length > 0 && (
            <ul className={styles.genres} aria-label="Genres">
              {movie.genres.map((genre) => <li key={genre}>{genre}</li>)}
            </ul>
          )}

          <p className={styles.overview}>{movie.overview || "No overview is available for this movie."}</p>

          <div className={styles.actions}><WatchlistButton movieId={movie.id} /></div>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="cast-heading">
        <h2 id="cast-heading">Cast</h2>
        {movie.cast.length === 0 ? <p className={styles.muted}>No cast information is available.</p> : (
          <ul className={styles.cast}>
            {movie.cast.map((person) => {
              const photo = tmdbImage(person.profilePath, "w185");
              return (
                <li key={`${person.id}-${person.character}`}>
                  {photo
                    ? <img className={styles.castPhoto} src={photo} alt={`Photo of ${person.name}`} width={185} height={278} loading="lazy" />
                    : <span className={styles.castNoPhoto} aria-hidden="true">No photo</span>}
                  <span className={styles.castName}>{person.name}</span>
                  {person.character && <span className={styles.castRole}>as {person.character}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <MovieReviews movieId={movie.id} />

      {/* Curator lists that include this movie; renders nothing when there are none. */}
      <div className={styles.lists}><MovieLists movieId={movie.id} /></div>
    </article>
  );
}
