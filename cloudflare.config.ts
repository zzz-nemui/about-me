import { bindings, defineConfig, defineWorker } from 'cf/config';

export default defineConfig({
  worker: defineWorker({
    name: 'mathematical-engineers-survival-kit',
    entrypoint: 'vinext/server/fetch-handler',
    compatibilityDate: '2026-06-01',
    compatibilityFlags: ['nodejs_compat'],
    assets: {
      htmlHandling: 'force-trailing-slash',
      notFoundHandling: '404-page',
    },
    env: { ASSETS: bindings.assets() },
  }),
});
