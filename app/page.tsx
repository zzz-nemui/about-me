import Link from 'next/link';
import { articles } from '../content/articles';

export default function Home() {
  return (
    <main>
      <h1>数理技術者のサバイバルキット</h1>
      <ul>
        {articles.map(({ category, slug, title }) => (
          <li key={`${category}/${slug}`}>
            <Link href={`/knowledge/${category}/${slug}/`}>{title}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
