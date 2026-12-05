import Link from "next/link";

export default function Forbidden() {
  return (
    <section className="profile-panel">
      <h1>Admin access required</h1>
      <p>Only Admin accounts can open moderation.</p>
      <Link href="/">Back to Home</Link>
    </section>
  );
}
