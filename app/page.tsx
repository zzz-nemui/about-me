import Link from 'next/link';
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
      {categories.length > 1 && (
        <nav aria-label="記事のカテゴリ">
          <ul className={styles.categoryLinks}>
            {categories.map(({ slug, title }) => (
              <li key={slug}>
                <a href={`#${slug}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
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
