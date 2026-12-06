import type { Profile } from '../../content/profile';

export function ProfileOverview({ profile }: { profile: Profile }) {
  return (
    <>
      <header>
        <h1>{profile.name}</h1>
        <p>{profile.introduction}</p>
      </header>
      {profile.experience.length > 0 && (
        <section>
          <h2>経験</h2>
          <ul>
            {profile.experience.map(({ title, description }) => (
              <li key={title}><strong>{title}</strong> — {description}</li>
            ))}
          </ul>
        </section>
      )}
      {profile.skills.length > 0 && (
        <section>
          <h2>知識・技術</h2>
          <ul>{profile.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
        </section>
      )}
      {profile.projects.length > 0 && (
        <section>
          <h2>制作物</h2>
          <ul>
            {profile.projects.map(({ title, description, href }) => (
              <li key={title}>
                {href ? <a href={href}>{title}</a> : <strong>{title}</strong>} — {description}
              </li>
            ))}
          </ul>
        </section>
      )}
      {profile.interests.length > 0 && (
        <section>
          <h2>関心</h2>
          <ul>{profile.interests.map((interest) => <li key={interest}>{interest}</li>)}</ul>
        </section>
      )}
    </>
  );
}
