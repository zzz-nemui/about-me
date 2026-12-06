import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '../../../../components/profile/SiteHeader';
import { articles } from '../../../../content/articles';
import { siteContent } from '../../../../content/site';
import styles from './page.module.css';

export function generateStaticParams() {
  return articles.map(({ category, slug }) => ({ category, slug }));
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const article = articles.find((entry) => entry.category === category && entry.slug === slug);
  if (!article) notFound();

  const Article = article.content;
  return (
    <>
      <SiteHeader brand={<Link href="/">{siteContent.brand}</Link>} />
      <main className={styles.reading}>
        <Link className={styles.back} href={`/#${article.category}`}>{siteContent.returnToArticlesLabel}</Link>
        <article className={styles.article}>
          <h1>{article.title}</h1>
          <Article />
        </article>
      </main>
    </>
  );
}
