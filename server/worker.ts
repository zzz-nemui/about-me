import vinext from 'vinext/server/fetch-handler';
import { handleSiteContentRequest, siteContentPath } from './site-content/editor-api';
import { renderPublishedHome } from './site-content/published-page';
import { createOwnerAuthenticator } from './site-content/owner-authentication';
import { SiteContentStore } from '../db/site-content-store';

type Bindings = {
  CONTENT_DB?: ConstructorParameters<typeof SiteContentStore>[0];
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUDIENCE?: string;
  ACCESS_OWNER_EMAIL?: string;
};

let ownerAuthentication: {
  key: string;
  authenticate: ReturnType<typeof createOwnerAuthenticator>;
} | undefined;

function ownerAuthenticator(env: Bindings) {
  const { ACCESS_TEAM_DOMAIN: teamDomain, ACCESS_AUDIENCE: audience, ACCESS_OWNER_EMAIL: ownerEmail } = env;
  if (!teamDomain || !audience || !ownerEmail) return undefined;

  const key = JSON.stringify([teamDomain, audience, ownerEmail]);
  if (ownerAuthentication?.key !== key) {
    ownerAuthentication = { key, authenticate: createOwnerAuthenticator({ teamDomain, audience, ownerEmail }) };
  }
  return ownerAuthentication.authenticate;
}

export default {
  async fetch(request: Request, env: Bindings, context: Parameters<typeof vinext.fetch>[2]) {
    const path = siteContentPath(request);
    if (path === '/api/site' || path.startsWith('/api/editor/')) {
      const store = env.CONTENT_DB ? new SiteContentStore(env.CONTENT_DB) : undefined;
      return handleSiteContentRequest(request, store, path === '/api/site' ? undefined : ownerAuthenticator(env));
    }
    if (path === '' && request.method === 'GET' && env.CONTENT_DB) {
      const headers = new Headers(request.headers);
      headers.delete('if-none-match');
      headers.delete('if-modified-since');
      headers.delete('range');
      const [response, snapshot] = await Promise.all([
        vinext.fetch(new Request(request, { headers }), env, context),
        new SiteContentStore(env.CONTENT_DB).readPublished(),
      ]);
      return renderPublishedHome(response, snapshot?.document);
    }
    return vinext.fetch(request, env, context);
  },
};
