import { isSiteDocument } from '../../lib/site-document.ts';

declare const HTMLRewriter: new () => {
  on(selector: string, handler: { element(element: RewriterElement): void }): InstanceType<typeof HTMLRewriter>;
  transform(response: Response): Response;
};

type RewriterElement = {
  setInnerContent(content: string, options?: { html: boolean }): void;
  setAttribute(name: string, value: string): void;
};

export function renderPublishedHome(response: Response, document: unknown): Response {
  if (response.status !== 200 || !response.headers.get('content-type')?.startsWith('text/html')) return response;

  // The static asset's validators describe the HTML before publication is applied.
  const copy = new Response(response.body, response);
  copy.headers.set('cache-control', 'no-store');
  for (const name of ['etag', 'last-modified', 'content-length']) copy.headers.delete(name);
  if (!isSiteDocument(document)) return copy;

  return new HTMLRewriter()
    .on('title', { element: (element) => element.setInnerContent(document.siteTitle) })
    .on('meta[name="description"]', {
      element: (element) => element.setAttribute('content', document.siteDescription),
    })
    .transform(copy);
}
