import type { Metadata } from "next";
import Link from "next/link";
import { MovieGrid } from "../../components/movies/MovieGrid";
import { SearchForm } from "../../components/movies/SearchForm";
import styles from "../../components/movies/movies.module.css";
import { getRatingStats, type RatingStats } from "../../services/ratings";
import { searchMovies, TmdbError, type SearchResults } from "../../services/tmdb";

type SearchParams = Promise<{ criteria?: string | string[]; page?: string | string[] }>;

const MAX_PAGE = 500; // TMDB serves at most 500 pages of results

function readParams(params: Awaited<SearchParams>) {
  const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";
  const criteria = first(params.criteria).trim().slice(0, 100);
  const requested = Number.parseInt(first(params.page), 10);
  const page = Number.isInteger(requested) && requested >= 1 ? Math.min(requested, MAX_PAGE) : 1;
  return { criteria, page };
}

const searchHref = (criteria: string, page: number) =>
  `/search?${new URLSearchParams({ criteria, ...(page > 1 && { page: String(page) }) })}`;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { criteria } = readParams(await searchParams);
  return { title: criteria ? `Search: ${criteria} · CineCircle` : "Search movies · CineCircle" };
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const { criteria, page } = readParams(await searchParams);

  let data: SearchResults | null = null;
  let ratings: RatingStats | null = null;
  let error = "";
  if (criteria) {
    try {
      data = await searchMovies(criteria, page);
      ratings = await getRatingStats(data.results.map((movie) => movie.id));
    } catch (caught) {
      error = caught instanceof TmdbError ? caught.message : "Search failed. Try again.";
    }
  }
  const totalPages = Math.min(data?.totalPages ?? 0, MAX_PAGE);

  return (
    <section className={styles.page}>
      <h1>Search movies</h1>
      <SearchForm criteria={criteria} />

      {!criteria && <p className={styles.summary}>Search by title to find a movie, read reviews and add it to your watchlist.</p>}

      {error && (
        <div className={styles.notice} role="alert">
          <h2>Search is unavailable</h2>
          <p className="error">{error}</p>
          <Link href={searchHref(criteria, page)}>Try again</Link>
        </div>
      )}

      {data && data.results.length === 0 && data.totalResults > 0 && (
        <div className={styles.notice}>
          <h2>That page is past the last result</h2>
          <p>“{criteria}” has {totalPages} {totalPages === 1 ? "page" : "pages"} of results.</p>
          <Link href={searchHref(criteria, 1)}>Go to the first page</Link>
        </div>
      )}

      {data && data.results.length === 0 && data.totalResults === 0 && (
        <div className={styles.notice}>
          <h2>No movies found for “{criteria}”</h2>
          <p>Check the spelling or try a shorter title.</p>
        </div>
      )}

      {data && data.results.length > 0 && (
        <>
          <p className={styles.summary} aria-live="polite">
            {data.totalResults.toLocaleString("en-US")} {data.totalResults === 1 ? "result" : "results"} for “{criteria}”
            {totalPages > 1 && ` · page ${page} of ${totalPages}`}
          </p>
          <MovieGrid movies={data.results} label={`Search results for ${criteria}`} criteria={criteria} ratings={ratings ?? undefined} />
          {totalPages > 1 && (
            <nav className={styles.pager} aria-label="Search result pages">
              {page > 1 ? <Link href={searchHref(criteria, page - 1)}>← Previous page</Link> : <span />}
              {page < totalPages ? <Link href={searchHref(criteria, page + 1)}>Next page →</Link> : <span />}
            </nav>
          )}
        </>
      )}
    </section>
  );
}
