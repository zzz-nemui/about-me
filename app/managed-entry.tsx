import { env } from 'cloudflare:workers';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { SiteBlocks } from '../components/profile/SiteBlocks';
import { SiteHeader } from '../components/profile/SiteHeader';
import { SiteContentStore } from '../db/site-content-store';
import { isSiteDocument } from '../lib/site-document';

type Collection = 'pages' | 'articles';

export type ManagedRouteProps = { params: Promise<{ slug: string }> };

const readPublishedEntry = cache(async (collection: Collection, slug: string) => {
  if (!env.CONTENT_DB) return null;
  const published = await new SiteContentStore(env.CONTENT_DB).readPublished();
  const document = published?.document;
  if (!isSiteDocument(document) || !('version' in document) || document.version !== 3) return null;

  const entry = document[collection].find((item) => item.slug === slug);
  return entry ? { entry, siteTitle: document.siteTitle } : null;
});

export async function managedEntryMetadata(collection: Collection, slug: string): Promise<Metadata> {
  const published = await readPublishedEntry(collection, slug);
  return published ? { title: published.entry.title, description: published.entry.description } : {};
}

export async function ManagedEntryPage({ collection, slug }: { collection: Collection; slug: string }) {
  const published = await readPublishedEntry(collection, slug);
  if (!published) notFound();

  const { entry, siteTitle } = published;
  return (
    <>
      <SiteHeader brand={<Link href="/">{siteTitle}</Link>} />
      <main className="mx-auto max-w-4xl px-4 pb-12 sm:px-8">
        <article>
          <header className="my-8">
            <h1>{entry.title}</h1>
            {entry.description && <p>{entry.description}</p>}
          </header>
          <SiteBlocks blocks={entry.blocks} />
        </article>
      </main>
    </>
  );
}
