import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';
import { Miniflare } from 'miniflare';
import { SiteContentStore } from '../../server/site-content/store.ts';

test('Workers render only published settings and escape them in the HTML', async (t) => {
  const renderer = new URL('../../server/site-content/published-page.ts', import.meta.url);
  const moduleSource = stripTypeScriptTypes(await readFile(renderer, 'utf8'));
  const schema = new URL('../../lib/site-document.ts', import.meta.url);
  const schemaSource = stripTypeScriptTypes(await readFile(schema, 'utf8'));
  const miniflare = new Miniflare({
    workers: [{
      config: {
        name: 'published-page-test',
        compatibilityDate: '2026-06-01',
        env: { CONTENT_DB: { type: 'd1', id: 'published-page-test' } },
        manifest: {
          mainModule: 'index.js',
          modules: {
            'lib/site-document.ts': { type: 'esm', contents: schemaSource },
            'server/site-content/published-page.js': { type: 'esm', contents: moduleSource },
            'index.js': { type: 'esm', contents: `
              import { renderPublishedHome } from './server/site-content/published-page.js';
              export default {
                async fetch(request, env) {
                  const document = await env.CONTENT_DB.prepare(
                    'SELECT published_content FROM site_content WHERE id = 1'
                  ).first('published_content');
                  const source = new Response(
                    '<!doctype html><html><head><title>Sample</title><meta name="description" content="Sample description"></head><body><main><h1>Sample profile</h1></main></body></html>',
                    { headers: { 'Content-Type': 'text/html', 'ETag': '"static"' } },
                  );
                  return renderPublishedHome(source, document ? JSON.parse(document) : null);
                },
              };
            ` },
          },
        },
      },
    }],
  });
  t.after(() => miniflare.dispose());

  const db = await miniflare.getD1Database('CONTENT_DB');
  const migration = new URL('../../migrations/0001_site_content.sql', import.meta.url);
  await db.prepare(await readFile(migration, 'utf8')).run();
  const store = new SiteContentStore(db);
  const url = 'https://about-me.example/';
  const document = {
    siteTitle: 'Published <site>',
    siteDescription: 'A "quoted" description',
    tools: [{ title: '<Useful tool>', url: 'https://example.org/?a=1&b=2' }],
  };

  assert.equal(await store.saveDraft(document, 0), 1);
  let response = await miniflare.dispatchFetch(url);
  let html = await response.text();
  assert.match(html, /<title>Sample<\/title>/);
  assert.equal(await store.publish(1), true);
  response = await miniflare.dispatchFetch(url);
  html = await response.text();
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('etag'), null);
  assert.match(html, /<title>Published &lt;site&gt;<\/title>/);
  assert.match(html, /<meta name="description" content="A &quot;quoted&quot; description"/);
  assert.match(html, /<h1>Sample profile<\/h1>/);

  assert.equal(await store.saveDraft({ ...document, siteTitle: 'Private edit', tools: [] }, 1), 2);
  response = await miniflare.dispatchFetch(url);
  html = await response.text();
  assert.match(html, /Published &lt;site&gt;/);
  assert.doesNotMatch(html, /Private edit/);
});
