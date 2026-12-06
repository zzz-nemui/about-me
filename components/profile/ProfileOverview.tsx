import type { ReactNode } from 'react';
import type { Profile } from '../../content/profile';
import { Card, CardContent } from '../ui/Card';
import styles from './ProfileOverview.module.css';

export function ProfileOverview({ profile, actions }: { profile: Profile; actions?: ReactNode }) {
  return (
    <>
      <header className={styles.hero}>
        <div className={styles.introduction}>
          <h1>{profile.name}</h1>
          <p>{profile.introduction}</p>
          {actions}
        </div>
        {profile.interests.length > 0 && (
          <Card className={styles.interests}>
            <CardContent>
              <h2>{profile.headings.interests}</h2>
              <ul>
                {profile.interests.map((interest) => <li key={interest}>{interest}</li>)}
              </ul>
            </CardContent>
          </Card>
        )}
      </header>
      {(profile.experience.length > 0 || profile.skills.length > 0) && (
        <div className={styles.details} id="profile">
          {profile.experience.length > 0 && (
            <section>
              <h2>{profile.headings.experience}</h2>
              <ul className={styles.entries}>
                {profile.experience.map(({ title, description }) => (
                  <li key={title}><strong>{title}</strong><p>{description}</p></li>
                ))}
              </ul>
            </section>
          )}
          {profile.skills.length > 0 && (
            <section>
              <h2>{profile.headings.skills}</h2>
              <ul className={styles.skills}>
                {profile.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </section>
          )}
        </div>
      )}
      {profile.projects.length > 0 && (
        <section className={styles.projects} id="projects" aria-labelledby="projects-heading">
          <h2 id="projects-heading">{profile.headings.projects}</h2>
          <ul className={styles.projectGrid}>
            {profile.projects.map(({ title, description, href }) => (
              <li key={title}>
                <Card className={styles.project}>
                  <CardContent>
                    <h3>{href ? <a href={href}>{title}</a> : title}</h3>
                    <p>{description}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
