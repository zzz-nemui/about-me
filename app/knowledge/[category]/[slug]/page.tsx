import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articles } from '../../../../content/articles';

export const dynamicParams = false;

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
    <main>
      <Link href="/">記事一覧へ戻る</Link>
      <article>
        <h1>{article.title}</h1>
        <Article />
      </article>
    </main>
  );
}
