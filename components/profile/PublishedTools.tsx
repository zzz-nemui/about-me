'use client';

import { useEffect, useState } from 'react';
import { isSiteDocument, record, type SiteDocument } from '../../lib/site-document.ts';
import { Card, CardContent } from '../ui/Card';
import styles from './PublishedTools.module.css';

export function PublishedTools() {
  const [tools, setTools] = useState<SiteDocument['tools']>([]);

  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/site', { signal: abort.signal });
        if (!response.ok) return;
        const snapshot: unknown = await response.json();
        if (!record(snapshot) || !isSiteDocument(snapshot.document) || abort.signal.aborted) return;

        const { siteTitle, siteDescription, tools } = snapshot.document;
        document.title = siteTitle;
        document.querySelector('meta[name="description"]')?.setAttribute('content', siteDescription);
        setTools(tools);
      } catch {
        // Keep the bundled profile when published content is unavailable.
      }
    }
    void load();
    return () => abort.abort();
  }, []);

  return <PublishedToolLinks tools={tools} />;
}

export function PublishedToolLinks({ tools }: Pick<SiteDocument, 'tools'>) {
  if (tools.length === 0) return null;
  return (
    <section aria-label="ツール" className={styles.tools}>
      <h2>ツール</h2>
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
