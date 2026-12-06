import type { ReactNode } from 'react';
import styles from './SiteHeader.module.css';

type SiteHeaderProps = {
  brand?: ReactNode;
  links?: readonly { title: string; href: string }[];
};

export function SiteHeader({ brand = 'About Me', links = [] }: SiteHeaderProps) {
  return (
    <header className={styles.shell}>
      <div className={styles.header}>
        <div className={styles.brand}>{brand}</div>
        {links.length > 0 && (
          <nav aria-label="サイト内ナビゲーション">
            {links.map(({ title, href }) => <a key={href} href={href}>{title}</a>)}
          </nav>
        )}
      </div>
    </header>
  );
}
