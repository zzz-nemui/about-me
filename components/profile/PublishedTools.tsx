'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isSiteDocument, record, type SiteDocument, type SiteLink } from '../../lib/site-document.ts';
import { SiteBlocks } from './SiteBlocks';
import { SiteHeader } from './SiteHeader';
import { Card, CardContent } from '../ui/Card';
import styles from './PublishedTools.module.css';

const PublishedToolContext = createContext<readonly SiteLink[]>([]);

export function PublishedHome({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<SiteDocument | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/site', { signal: abort.signal });
        if (!response.ok) return;
        const snapshot: unknown = await response.json();
        if (!record(snapshot) || !isSiteDocument(snapshot.document) || abort.signal.aborted) return;

        const { siteTitle, siteDescription } = snapshot.document;
        document.title = siteTitle;
        document.querySelector('meta[name="description"]')?.setAttribute('content', siteDescription);
        setSite(snapshot.document);
      } catch {
        // Keep the bundled profile when published content is unavailable.
      }
    }
    void load();
    return () => abort.abort();
  }, []);

  if (site && 'blocks' in site) {
    const links = site.blocks.map((block, index) => ({ title: block.heading, href: `#section-${index + 1}` }));
    return (
      <>
        <SiteHeader brand={site.siteTitle} links={links} />
        <main className={styles.composed}>
          <header>
            <h1>{site.siteTitle}</h1>
            {site.siteDescription && <p>{site.siteDescription}</p>}
          </header>
          <SiteBlocks blocks={site.blocks} />
        </main>
      </>
    );
  }
  return <PublishedToolContext value={site && 'tools' in site ? site.tools : []}>{children}</PublishedToolContext>;
}

export function PublishedTools({ heading }: { heading: string }) {
  return <PublishedToolLinks heading={heading} tools={useContext(PublishedToolContext)} />;
}

export function PublishedToolLinks({ heading, tools }: { heading: string; tools: readonly SiteLink[] }) {
  if (tools.length === 0) return null;
  return (
    <section aria-label={heading} className={styles.tools}>
      <h2>{heading}</h2>
      <ul>
        {tools.map(({ title, url }, index) => (
          <li key={`${index}:${url}`}>
            <Card>
              <CardContent className="p-0">
                <a href={url}>
                  {title} <span aria-hidden="true">↗</span>
                </a>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
