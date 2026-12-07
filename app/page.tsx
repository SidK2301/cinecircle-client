import Link from "next/link";
import { getTrending } from "../services/tmdb";
import { tmdbImage } from "../services/tmdbImages";
import { HomeFeed } from "../components/HomeFeed";

export default async function Home() {
  const trending = await getTrending().catch(() => []);

  return (
    <>
      <section className="landing">
        <h1>CineCircle</h1>
        <p>Discover movies, share reviews, and build a watchlist.</p>
        <p><a className="team-link" href="/team">Meet the team and view project repositories</a></p>
      </section>

      <div className="home-content">
        <section>
          <h2>Trending This Week</h2>
          {trending.length === 0 ? (
            <p>Trending movies are unavailable right now.</p>
          ) : (
            <ul className="movie-grid">
              {trending.slice(0, 10).map((movie) => {
                const poster = tmdbImage(movie.posterPath, "w185");
                return (
                  <li key={movie.id}>
                    <Link href={`/details/${movie.id}`}>
                      {poster && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={poster} alt={movie.title} />
                      )}
                      {movie.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <HomeFeed />
      </div>
    </>
  );
}
