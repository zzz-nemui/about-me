import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { Miniflare } from 'miniflare';
import { SiteContentStore } from '../../server/site-content/store.ts';

const migration = new URL('../../migrations/0001_site_content.sql', import.meta.url);

test('D1 keeps draft saves private and publishes exactly the requested revision', async (t) => {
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
  const store = new SiteContentStore(database);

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
