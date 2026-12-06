import Link from 'next/link';
import { CategoryNavigation } from '../components/knowledge/CategoryNavigation';
import { ProfileOverview } from '../components/profile/ProfileOverview';
import { PublishedTools } from '../components/profile/PublishedTools';
import { profile } from '../content/profile';
import { articleCategories, articles } from '../content/articles';
import styles from './page.module.css';

export default function Home() {
  const categories = articleCategories
    .map((category) => ({
      ...category,
      articles: articles.filter((article) => article.category === category.slug),
    }))
    .filter((category) => category.articles.length > 0);

  return (
    <main className={styles.home}>
      <ProfileOverview profile={profile} />
      <PublishedTools />
      {categories.length > 0 && (
        <section aria-label="記事">
          <h2>記事</h2>
          <CategoryNavigation categories={categories} />
          {categories.map(({ slug, title, articles: entries }) => (
            <section key={slug} id={slug} className={styles.category}>
              <h3>{title}</h3>
              <ul className={styles.articles}>
                {entries.map((article) => (
                  <li key={article.slug}>
                    <Link
                      className={styles.articleLink}
                      href={`/knowledge/${slug}/${article.slug}/`}
                    >
                      <h4>{article.title}</h4>
                      <p>{article.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      )}
    </main>
  );
}
