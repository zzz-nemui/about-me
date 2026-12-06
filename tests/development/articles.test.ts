import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

test('the development Worker renders the home page and its MDX articles', { timeout: 60_000 }, async (t) => {
  const server = await createServer({
    server: { host: '127.0.0.1', port: 0, strictPort: true },
  });
  t.after(() => server.close());
  await server.listen();

  const baseUrl = server.resolvedUrls?.local[0];
  assert.ok(baseUrl, 'Vite must expose a loopback URL');
  const home = await fetch(baseUrl);
  assert.equal(home.status, 200, 'The home page must load in development');

  const paths = new Set(Array.from((await home.text()).matchAll(/href="(\/knowledge\/[^"?#]+)"/g),
    ([, path]) => path));
  assert.ok(paths.size > 0, 'The home page must link to articles');
  for (const path of paths) {
    const response: Response = await fetch(new URL(path, baseUrl));
    assert.equal(response.status, 200, `The MDX page ${path} must load in development`);
    assert.match(await response.text(), /<article(?:\s|>)/);
  }
});
