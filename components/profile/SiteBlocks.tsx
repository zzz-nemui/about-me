import type { SiteBlock } from '../../lib/site-document';
import { Card, CardContent } from '../ui/Card';
import styles from './SiteBlocks.module.css';

export function SiteBlocks({ blocks }: { blocks: readonly SiteBlock[] }) {
  return blocks.map((block, index) => (
    <section key={index} id={`section-${index + 1}`} className={styles.section}>
      <h2>{block.heading}</h2>
      {block.kind === 'text' ? <p>{block.body}</p> : (
        <ul>
          {block.links.map(({ title, url }, linkIndex) => (
            <li key={`${linkIndex}:${url}`}>
              <Card><CardContent className="p-0"><a href={url}>{title}</a></CardContent></Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  ));
}
