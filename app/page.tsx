import Link from 'next/link';
import { CategoryNavigation } from '../components/knowledge/CategoryNavigation';
import { ProfileOverview } from '../components/profile/ProfileOverview';
import { PublishedHome, PublishedTools } from '../components/profile/PublishedTools';
import { SiteHeader } from '../components/profile/SiteHeader';
import { Card, CardContent } from '../components/ui/Card';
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

  const links = [
    ...(profile.experience.length || profile.skills.length ? [{ title: 'プロフィール', href: '#profile' }] : []),
    ...(profile.projects.length ? [{ title: '制作物', href: '#projects' }] : []),
    ...(categories.length ? [{ title: '記事', href: '#articles' }] : []),
  ];

  return (
    <PublishedHome>
      <SiteHeader brand={<Link href="/">About Me</Link>} links={links} />
      <main className={styles.home}>
        <ProfileOverview
          profile={profile}
          actions={categories.length > 0 && <a className={styles.primaryLink} href="#articles">記事を読む <span aria-hidden="true">↓</span></a>}
        />
        <PublishedTools />
        {categories.length > 0 && (
          <section id="articles" className={styles.writing} aria-label="記事">
            <h2>記事</h2>
            <CategoryNavigation categories={categories} />
            <div className={styles.categories}>
              {categories.map(({ slug, title, articles: entries }) => (
                <section key={slug} id={slug} className={styles.category}>
                  <h3>{title}</h3>
                  <ul className={styles.articles}>
                    {entries.map((article) => (
                      <li key={article.slug}>
                        <Card className={styles.articleCard}>
                          <CardContent className="p-0">
                            <Link className={styles.articleLink} href={`/knowledge/${slug}/${article.slug}/`}>
                              <div>
                                <h4>{article.title}</h4>
                                <p>{article.description}</p>
                              </div>
                              <span aria-hidden="true">↗</span>
                            </Link>
                          </CardContent>
                        </Card>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>
        )}
      </main>
    </PublishedHome>
  );
}
