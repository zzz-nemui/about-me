import type { SiteBlock } from '../../lib/site-document';
import { CancellationDemo } from '../knowledge/CancellationDemo';
import { Card, CardContent } from '../ui/Card';
import styles from './SiteBlocks.module.css';

function BlockContent({ block }: { block: SiteBlock }) {
  switch (block.kind) {
    case 'text':
      return <p>{block.body}</p>;
    case 'links':
      return (
        <ul>
          {block.links.map(({ title, url }, index) => (
            <li key={`${index}:${url}`}>
              <Card><CardContent className="p-0"><a href={url}>{title}</a></CardContent></Card>
            </li>
          ))}
        </ul>
      );
    case 'built-in-tool':
      return (
        <Card><CardContent>
          {block.description && <p>{block.description}</p>}
          <CancellationDemo />
        </CardContent></Card>
      );
    case 'external-tool':
      return (
        <Card><CardContent>
          {block.description && <p>{block.description}</p>}
          <a href={block.link.url}>{block.link.title}</a>
        </CardContent></Card>
      );
  }
}

export function SiteBlocks({ blocks }: { blocks: readonly SiteBlock[] }) {
  return blocks.map((block, index) => (
    <section key={index} id={`section-${index + 1}`} className={styles.section}>
      <h2>{block.heading}</h2>
      <BlockContent block={block} />
    </section>
  ));
}
