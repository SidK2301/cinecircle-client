const team = [
  { name: "Siddhi Kore", section: "CS 5610-02 Web Development" },
  { name: "Shreyash Sawant", section: "CS 5610-02 Web Development" },
  { name: "Ietisha Rathod", section: "CS 5610-02 Web Development" }
];

export const metadata = {
  title: "Team and Project Links | CineCircle",
  description: "CineCircle team members, course sections, and project repositories."
};

export default function TeamPage() {
  return (
    <div className="team-page">
      <a href="/" className="team-back">← Back to CineCircle</a>
      <h1>Team and Project Links</h1>
      <p className="team-intro">Meet the CineCircle team and explore both project repositories.</p>

      <section className="team-panel" aria-labelledby="team-members-heading">
        <h2 id="team-members-heading">Team members</h2>
        <ul className="team-list">
          {team.map((member) => (
            <li key={member.name}>
              <strong>{member.name}</strong>
              <span>Course section: {member.section}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="team-panel" aria-labelledby="repositories-heading">
        <h2 id="repositories-heading">Project repositories</h2>
        <ul className="repo-list">
          <li><a href="https://github.com/SidK2301/cinecircle-client">CineCircle frontend repository</a></li>
          <li><a href="https://github.com/SidK2301/cinecircle-server">CineCircle server repository</a></li>
        </ul>
      </section>
    </div>
  );
}
