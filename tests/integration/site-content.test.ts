import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test, type TestContext } from 'node:test';
import { Miniflare } from 'miniflare';
import { handleSiteContentRequest } from '../../server/site-content/editor-api.ts';
import { SiteContentStore } from '../../db/site-content-store.ts';

const migration = new URL('../../db/migrations/0001_site_content.sql', import.meta.url);

async function createStore(t: TestContext) {
  const miniflare = new Miniflare({
    workers: [{
      config: {
        name: 'site-content-test',
        compatibilityDate: '2026-06-01',
        manifest: {
          mainModule: 'index.js',
          modules: {
            'index.js': { type: 'esm', contents: 'export default { fetch() { return new Response(null); } };' },
          },
        },
        env: { CONTENT_DB: { type: 'd1', id: 'site-content-test' } },
      },
    }],
  });
  t.after(() => miniflare.dispose());

  const database = await miniflare.getD1Database('CONTENT_DB');
  await database.prepare(await readFile(migration, 'utf8')).run();
  return new SiteContentStore(database);
}

test('D1 keeps draft saves private and publishes exactly the requested revision', async (t) => {
  const store = await createStore(t);

  assert.equal(await store.readDraft(), null);
  assert.equal(await store.readPublished(), null);

  const first = { profile: { name: 'Sample' }, tools: [{ url: 'https://example.org/tool' }] };
  assert.equal(await store.saveDraft(first, 0), 1);
  assert.deepEqual(await store.readDraft(), { revision: 1, document: first });
  assert.equal(await store.readPublished(), null);
  assert.equal(await store.publish(1), true);
  assert.deepEqual(await store.readPublished(), { revision: 1, document: first });

  const updated = { profile: { name: 'Updated' }, tools: [] };
  assert.equal(await store.saveDraft(updated, 1), 2);
  assert.deepEqual(await store.readPublished(), { revision: 1, document: first });
  assert.equal(await store.saveDraft(first, 0), null);
  assert.equal(await store.saveDraft(first, 1), null);
  assert.equal(await store.publish(1), false);
  assert.deepEqual(await store.readDraft(), { revision: 2, document: updated });
  assert.deepEqual(await store.readPublished(), { revision: 1, document: first });
  assert.equal(await store.publish(2), true);
  assert.deepEqual(await store.readPublished(), { revision: 2, document: updated });

  const candidates = [{ title: 'One editor tab' }, { title: 'Another editor tab' }];
  const revisions = await Promise.all(candidates.map((document) => store.saveDraft(document, 2)));
  assert.equal(revisions.filter((revision) => revision === 3).length, 1);
  assert.equal(revisions.filter((revision) => revision === null).length, 1);
  assert.deepEqual(await store.readDraft(), { revision: 3, document: candidates[revisions.indexOf(3)] });
  assert.deepEqual(await store.readPublished(), { revision: 2, document: updated });
});


test('editor API validates, saves and publishes while public reads only see the published revision', async (t) => {
  const store = await createStore(t);
  const origin = 'https://about-me.example';
  const document = {
    siteTitle: 'My site',
    siteDescription: 'A personal portfolio.',
    tools: [{ title: 'My tool', url: 'https://example.org/tool' }],
  };
  function call(path: string, { method = 'GET', body, owner = true, requestOrigin = origin }:
    { method?: string; body?: string; owner?: boolean; requestOrigin?: string } = {}) {
    return handleSiteContentRequest(new Request(origin + path, {
      method,
      body,
      headers: { origin: requestOrigin, 'content-type': 'application/json' },
    }), store, async () => owner ? { authorized: true } : { authorized: false, status: 401 });
  }

  const draft = '/api/editor/draft';
  const publish = '/api/editor/publish';
  const publicPath = '/api/site';
  const body = JSON.stringify({ revision: 0, document });
  assert.equal((await call(draft, { owner: false })).status, 401);
  assert.equal((await call(draft, { method: 'PUT', body, requestOrigin: 'https://other.example' })).status, 403);
  assert.equal((await call(draft, { method: 'PUT', body: ' '.repeat(65_537) })).status, 413);
  assert.equal((await call(draft, { method: 'PUT', body: '{invalid' })).status, 400);
  for (const invalid of [
    { ...document, siteTitle: 'x'.repeat(121) },
    { ...document, tools: [{ title: 'Invalid URL', url: 'http://example.org/tool' }] },
    { ...document, tools: [{ title: 'Relative URL', url: 'https:example.org/tool' }] },
    { ...document, tools: [{ title: 'Invalid URL', url: 'javascript:void(0)' }] },
    { ...document, tools: Array(21).fill(document.tools[0]) },
    { ...document, extra: 'Unexpected field' },
  ]) {
    assert.equal((await call(draft, { method: 'PUT', body: JSON.stringify({ revision: 0, document: invalid }) })).status, 400);
  }
  assert.equal((await call(publish, { method: 'POST', body: '{"revision":1}' })).status, 409);

  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), null);
  const saved = await call(draft, { method: 'PUT', body });
  assert.equal(saved.status, 200);
  assert.equal(saved.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await saved.json(), { revision: 1 });
  assert.equal((await call(draft, { method: 'PUT', body })).status, 409);
  assert.deepEqual(await (await call(draft)).json(), { revision: 1, document });
  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), null);

  assert.equal((await call(publish, { method: 'POST', body: '{"revision":1}' })).status, 200);
  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), { revision: 1, document });

  const updated = { ...document, siteTitle: '<b>New title</b>' };
  assert.equal((await call(draft, { method: 'PUT', body: JSON.stringify({ revision: 1, document: updated }) })).status, 200);
  assert.deepEqual(await (await call(draft)).json(), { revision: 2, document: updated });
  assert.equal((await call(publish, { method: 'POST', body: '{"revision":1}' })).status, 409);
  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), { revision: 1, document });

  const layout = {
    version: 2,
    siteTitle: 'My layout',
    siteDescription: 'An ordered set of sections.',
    blocks: [
      { kind: 'links', heading: 'References', links: [{ title: 'An article', url: '/knowledge/topic/article/' }] },
      { kind: 'text', heading: 'About', body: 'This is my own introduction.' },
    ],
  };
  const invalidLayout = { ...layout, blocks: [{ kind: 'links', heading: 'Invalid', links: [{ title: 'External', url: '//example.org' }] }] };
  assert.equal((await call(draft, { method: 'PUT', body: JSON.stringify({ revision: 2, document: invalidLayout }) })).status, 400);
  const toolLayout = {
    ...layout,
    blocks: [...layout.blocks,
      { kind: 'built-in-tool', heading: 'Numerical demo', description: '', tool: 'cancellation' },
      { kind: 'external-tool', heading: 'Resource', description: '', link: { title: 'Open resource', url: 'https://example.org' } },
    ],
  };
  for (const invalid of [
    { kind: 'built-in-tool', heading: 'Unknown tool', description: '', tool: 'unknown' },
    { kind: 'external-tool', heading: 'Invalid URL', description: '', link: { title: 'Invalid link', url: '/local/' } },
  ]) {
    const response = await call(draft, { method: 'PUT', body: JSON.stringify({ revision: 2, document: { ...layout, blocks: [invalid] } }) });
    assert.equal(response.status, 400);
  }
  const layoutSave = await call(draft, { method: 'PUT', body: JSON.stringify({ revision: 2, document: toolLayout }) });
  assert.deepEqual(await layoutSave.json(), { revision: 3 });
  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), { revision: 1, document });
  assert.equal((await call(publish, { method: 'POST', body: '{"revision":3}' })).status, 200);
  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), { revision: 3, document: toolLayout });

  const page = {
    id: 'page-1',
    slug: 'resources',
    title: 'Resources',
    description: 'Selected references.',
    blocks: [{ kind: 'text', heading: 'Overview', body: 'A short introduction.' }],
  };
  const article = { ...page, id: 'article-1', title: 'Resource notes' };
  const managed = { ...layout, version: 3, pages: [page], articles: [article] };
  for (const invalid of [
    { ...managed, pages: [{ ...page, slug: 'invalid/path' }] },
    { ...managed, pages: [page, { ...page, id: 'page-2' }] },
    { ...managed, articles: [{ ...article, id: page.id }] },
    { ...managed, pages: Array.from({ length: 21 }, (_, index) => ({ ...page, id: `page-${index}`, slug: `page-${index}` })) },
    { ...managed, articles: [{ ...article, blocks: [{ kind: 'text', heading: 'Missing body' }] }] },
  ]) {
    const response = await call(draft, { method: 'PUT', body: JSON.stringify({ revision: 3, document: invalid }) });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'invalid_document' });
  }
  const managedSave = await call(draft, { method: 'PUT', body: JSON.stringify({ revision: 3, document: managed }) });
  assert.equal(managedSave.status, 200);
  assert.deepEqual(await managedSave.json(), { revision: 4 });
  assert.deepEqual(await (await call(draft)).json(), { revision: 4, document: managed });
  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), { revision: 3, document: toolLayout });
  assert.equal((await call(publish, { method: 'POST', body: '{"revision":4}' })).status, 200);
  assert.deepEqual(await (await call(publicPath, { owner: false })).json(), { revision: 4, document: managed });
});
