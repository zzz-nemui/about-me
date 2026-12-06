import type { createOwnerAuthenticator } from './owner-authentication.ts';
import type { SiteContentStore } from '../../db/site-content-store.ts';
import { isSiteDocument, record } from '../../lib/site-document.ts';

const maxBodyBytes = 65_536;

type AuthenticateOwner = ReturnType<typeof createOwnerAuthenticator>;

export function siteContentPath(request: Request) {
  const { pathname } = new URL(request.url);
  return pathname.replace(/\/$/, '');
}

function json(value: unknown, status = 200, headers?: HeadersInit) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('cache-control', 'no-store');
  responseHeaders.set('x-content-type-options', 'nosniff');
  return Response.json(value, { status, headers: responseHeaders });
}

async function readJson(request: Request): Promise<{ value: unknown } | { status: 400 | 413 | 415 }> {
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    return { status: 415 };
  }
  if (Number(request.headers.get('content-length')) > maxBodyBytes) return { status: 413 };
  if (!request.body) return { status: 400 };

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let body = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        return { status: 413 };
      }
      body += decoder.decode(value, { stream: true });
    }
    return { value: JSON.parse(body + decoder.decode()) };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
}

export async function handleSiteContentRequest(
  request: Request,
  store?: SiteContentStore,
  authenticateOwner?: AuthenticateOwner,
): Promise<Response> {
  const path = siteContentPath(request);
  if (path === '/api/site') {
    if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405, { allow: 'GET' });
    return json(store ? await store.readPublished() : null);
  }

  if (path !== '/api/editor/draft' && path !== '/api/editor/publish') return json({ error: 'not_found' }, 404);
  if (!store || !authenticateOwner) return json({ error: 'editor_unavailable' }, 503);

  const auth = await authenticateOwner(request);
  if (!auth.authorized) return json({ error: auth.status === 401 ? 'unauthenticated' : 'forbidden' }, auth.status);

  const draft = path === '/api/editor/draft';
  if (draft && request.method === 'GET') return json(await store.readDraft());
  const writeMethod = draft ? 'PUT' : 'POST';
  if (request.method !== writeMethod) {
    return json({ error: 'method_not_allowed' }, 405, { allow: draft ? 'GET, PUT' : 'POST' });
  }
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return json({ error: 'forbidden_origin' }, 403);
  }

  const parsed = await readJson(request);
  if ('status' in parsed) {
    const error = { 400: 'invalid_json', 413: 'request_too_large', 415: 'unsupported_media_type' }[parsed.status];
    return json({ error }, parsed.status);
  }
  const input = parsed.value;
  if (!record(input) || typeof input.revision !== 'number' || !Number.isSafeInteger(input.revision)
    || input.revision < (draft ? 0 : 1)) {
    return json({ error: 'invalid_revision' }, 400);
  }

  if (draft) {
    if (Object.keys(input).length !== 2 || !isSiteDocument(input.document)) {
      return json({ error: 'invalid_document' }, 400);
    }
    const revision = await store.saveDraft(input.document, input.revision);
    return revision === null ? json({ error: 'revision_conflict' }, 409) : json({ revision });
  }
  if (Object.keys(input).length !== 1) return json({ error: 'invalid_document' }, 400);
  return await store.publish(input.revision)
    ? json({ revision: input.revision })
    : json({ error: 'revision_conflict' }, 409);
}
