import { bindings, defineConfig, defineWorker } from 'cf/config';

const localDatabaseId = 'bba0c332-c34f-488a-a4df-a0202649289f';

function contentBindings(mode: string | undefined) {
  if (mode === 'development') return { CONTENT_DB: bindings.d1({ id: localDatabaseId }) };
  if (mode !== 'production') return {};

  const databaseId = process.env.CLOUDFLARE_CONTENT_DB_ID?.trim();
  const teamDomain = process.env.ACCESS_TEAM_DOMAIN?.trim();
  const audience = process.env.ACCESS_AUDIENCE?.trim();
  if (!databaseId && !teamDomain && !audience) return {};
  if (!databaseId || !teamDomain || !audience) {
    throw new Error('Configure all production D1 and Access settings together.');
  }
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(databaseId)
    || databaseId.toLowerCase() === localDatabaseId) {
    throw new Error('Configure a dedicated production D1 database ID.');
  }
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(teamDomain)) {
    throw new Error('ACCESS_TEAM_DOMAIN must be a Cloudflare Access team HTTPS origin.');
  }

  return {
    CONTENT_DB: bindings.d1({ id: databaseId }),
    ACCESS_TEAM_DOMAIN: bindings.text(teamDomain),
    ACCESS_AUDIENCE: bindings.text(audience),
    ACCESS_OWNER_EMAIL: bindings.secret(),
  };
}

export default defineConfig(({ mode }) => ({
  worker: defineWorker({
    name: 'mathematical-engineers-survival-kit',
    entrypoint: './server/worker.ts',
    compatibilityDate: '2026-06-01',
    compatibilityFlags: ['nodejs_compat'],
    assets: {
      runWorkerFirst: ['/', '/api/site', '/api/site/', '/api/editor/*', '/pages/*', '/articles/*'],
      htmlHandling: 'force-trailing-slash',
      notFoundHandling: '404-page',
    },
    env: {
      ASSETS: bindings.assets(),
      ...contentBindings(mode),
    },
  }),
}));
