import styles from './CategoryNavigation.module.css';

export type CategoryNavigationProps = {
  categories: readonly { slug: string; title: string }[];
};

export function CategoryNavigation({ categories }: CategoryNavigationProps) {
  if (categories.length < 2) return null;

  return (
    <nav aria-label="記事のカテゴリ">
      <ul className={styles.links}>
        {categories.map(({ slug, title }) => (
          <li key={slug}>
            <a href={`#${slug}`}>{title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
