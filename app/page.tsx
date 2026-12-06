import Link from 'next/link';
import { CategoryNavigation } from '../components/knowledge/CategoryNavigation';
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
      <h1>数理技術者のサバイバルキット</h1>
      <CategoryNavigation categories={categories} />
      {categories.map(({ slug, title, articles: entries }) => (
        <section key={slug} id={slug} className={styles.category}>
          <h2>{title}</h2>
          <ul className={styles.articles}>
            {entries.map((article) => (
              <li key={article.slug}>
                <Link
                  className={styles.articleLink}
                  href={`/knowledge/${slug}/${article.slug}/`}
                >
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
