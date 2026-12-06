declare module 'cloudflare:workers' {
  export const env: {
    CONTENT_DB?: ConstructorParameters<typeof import('../db/site-content-store').SiteContentStore>[0];
  };
}
