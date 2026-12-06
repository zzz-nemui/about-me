import { bindings, defineConfig, defineWorker } from 'cf/config';

export default defineConfig(({ mode }) => ({
  worker: defineWorker({
    name: 'mathematical-engineers-survival-kit',
    entrypoint: 'vinext/server/fetch-handler',
    compatibilityDate: '2026-06-01',
    compatibilityFlags: ['nodejs_compat'],
    assets: {
      htmlHandling: 'force-trailing-slash',
      notFoundHandling: '404-page',
    },
    env: {
      ASSETS: bindings.assets(),
      ...(mode === 'development' ? {
        CONTENT_DB: bindings.d1({ id: 'bba0c332-c34f-488a-a4df-a0202649289f' }),
      } : {}),
    },
  }),
}));
