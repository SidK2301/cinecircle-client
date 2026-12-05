export function UserReviews({ uid }: { uid: string }) {
  return (
    <section className="profile-panel" aria-label="Reviews" data-user-id={uid}>
      <h2>Reviews</h2>
      <p>Reviews will appear here.</p>
    </section>
  );
}
