import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { Miniflare } from 'miniflare';
import { createServer } from 'vite';
import { SiteContentStore } from '../../db/site-content-store.ts';

test('managed routes render only the published D1 revision', { timeout: 60_000 }, async (t) => {
  const state = await mkdtemp(join(tmpdir(), 'about-me-managed-routes-'));
  const previousState = process.env.CLOUDFLARE_LOCAL_STATE_DIR;
  process.env.CLOUDFLARE_LOCAL_STATE_DIR = state;

  const miniflare = new Miniflare({
    resourcePersistencePath: join(state, 'v3'),
    workers: [{
      config: {
        name: 'managed-content-test',
        compatibilityDate: '2026-06-01',
        manifest: {
          mainModule: 'index.js',
          modules: { 'index.js': { type: 'esm', contents: 'export default { fetch() { return new Response(null); } };' } },
        },
        env: { CONTENT_DB: { type: 'd1', id: 'bba0c332-c34f-488a-a4df-a0202649289f' } },
      },
    }],
  });
  const server = createServer({ server: { host: '127.0.0.1', port: 0, strictPort: true } });
  t.after(async () => {
    await server.then((worker) => worker.close(), () => undefined);
    await miniflare.dispose();
    if (previousState === undefined) delete process.env.CLOUDFLARE_LOCAL_STATE_DIR;
    else process.env.CLOUDFLARE_LOCAL_STATE_DIR = previousState;
    await rm(state, { recursive: true, force: true });
  });
  const db = await miniflare.getD1Database('CONTENT_DB');
  const migration = new URL('../../db/migrations/0001_site_content.sql', import.meta.url);
  await db.prepare(await readFile(migration, 'utf8')).run();
  const store = new SiteContentStore(db);
  const page = {
    id: 'page-1',
    slug: 'reference',
    title: 'Published reference',
    description: 'A selected resource.',
    blocks: [
      { kind: 'text', heading: 'Details', body: 'A <strong>plain text</strong> example.' },
      { kind: 'built-in-tool', heading: 'Numerical demo', description: '', tool: 'cancellation' },
      { kind: 'external-tool', heading: 'Resource finder', description: 'Find a resource.', link: { title: 'Open resource finder', url: 'https://example.org/finder' } },
    ],
  };
  const article = { ...page, id: 'article-1', title: 'Published article' };
  const document = { version: 3, siteTitle: 'Example site', siteDescription: '', blocks: [], pages: [page], articles: [article] };

  const worker = await server;
  await worker.listen();
  const base = worker.resolvedUrls?.local[0];
  assert.ok(base);

  assert.equal(await store.saveDraft(document, 0), 1);
  assert.equal((await fetch(new URL('/pages/reference/', base))).status, 404);
  assert.equal((await fetch(new URL('/articles/reference/', base))).status, 404);
  assert.equal(await store.publish(1), true);

  for (const [collection, entry] of [['pages', page], ['articles', article]] as const) {
    const response: Response = await fetch(new URL(`/${collection}/reference/`, base));
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(`<title>${entry.title}</title>`));
    assert.ok(html.includes(`<h1>${entry.title}</h1>`));
    assert.ok(html.includes('<h2>Numerical demo</h2>'));
    assert.ok(html.includes('<a href="https://example.org/finder">Open resource finder</a>'));
    assert.match(html, /A &lt;strong&gt;plain text&lt;\/strong&gt; example\./);
  }

  assert.equal(await store.saveDraft({ ...document, pages: [{ ...page, slug: 'private-change' }] }, 1), 2);
  assert.equal((await fetch(new URL('/pages/private-change/', base))).status, 404);
  assert.equal((await fetch(new URL('/pages/reference/', base))).status, 200);
  assert.equal(await store.publish(2), true);
  assert.equal((await fetch(new URL('/pages/reference/', base))).status, 404);
  assert.equal((await fetch(new URL('/pages/private-change/', base))).status, 200);
});
