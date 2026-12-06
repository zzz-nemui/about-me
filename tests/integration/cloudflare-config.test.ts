import assert from 'node:assert/strict';
import { test } from 'node:test';
import config from '../../cloudflare.config.ts';

const local = { mode: 'development', isPreview: false };
const production = { mode: 'production', isPreview: false };
const databaseId = '11111111-2222-4333-8444-555555555555';

test('production content bindings are opt-in and separate from local D1', (t) => {
  const settings = {
    CLOUDFLARE_CONTENT_DB_ID: databaseId,
    ACCESS_TEAM_DOMAIN: 'https://example.cloudflareaccess.com',
    ACCESS_AUDIENCE: 'example-audience',
  };
  const originals = Object.fromEntries(Object.keys(settings).map((name) => [name, process.env[name]]));
  t.after(() => {
    for (const [name, value] of Object.entries(originals)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });

  for (const name of Object.keys(settings)) delete process.env[name];
  assert.deepEqual(config(production).worker!.env, { ASSETS: { type: 'assets' } });
  const localWithoutProduction = config(local).worker!.env;

  process.env.CLOUDFLARE_CONTENT_DB_ID = databaseId;
  assert.throws(() => config(production), /production D1 and Access settings/);

  Object.assign(process.env, settings);
  assert.deepEqual(config(local).worker!.env, localWithoutProduction);
  assert.deepEqual(config(production).worker!.env, {
    ASSETS: { type: 'assets' },
    CONTENT_DB: { type: 'd1', id: databaseId },
    ACCESS_TEAM_DOMAIN: { type: 'text', value: settings.ACCESS_TEAM_DOMAIN },
    ACCESS_AUDIENCE: { type: 'text', value: settings.ACCESS_AUDIENCE },
    ACCESS_OWNER_EMAIL: { type: 'secret' },
  });
});
