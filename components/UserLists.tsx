export function UserLists({ uid }: { uid: string }) {
  return (
    <section className="profile-panel" aria-label="Recommendation lists" data-user-id={uid}>
      <h2>Recommendation lists</h2>
      <p>Published recommendation lists will appear here.</p>
    </section>
  );
}
