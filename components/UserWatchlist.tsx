export function UserWatchlist({ uid }: { uid: string }) {
  return (
    <section className="profile-panel" aria-label="Watchlist" data-user-id={uid}>
      <h2>Watchlist</h2>
      <p>Saved movies will appear here.</p>
    </section>
  );
}
