export type SiteLink = { title: string; url: string };

export type SiteBlock =
  | { kind: 'text'; heading: string; body: string }
  | { kind: 'links'; heading: string; links: SiteLink[] };

type SiteMetadata = { siteTitle: string; siteDescription: string };

export type LayoutDocument = SiteMetadata & { version: 2; blocks: SiteBlock[] };
export type SiteDocument = LayoutDocument | (SiteMetadata & { tools: SiteLink[] });

export const siteDocumentLimits = {
  title: 120,
  description: 320,
  body: 4000,
  url: 2048,
  links: 20,
  blocks: 20,
} as const;

export function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, maxLength: number, allowEmpty = false): value is string {
  return typeof value === 'string' && value.length <= maxLength && (allowEmpty || value.trim().length > 0);
}

function httpsUrl(value: string): boolean {
  if (!value.startsWith('https://') || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isSiteLink(value: unknown, allowRelative = true): value is SiteLink {
  if (!record(value) || Object.keys(value).length !== 2
    || !text(value.title, siteDocumentLimits.title) || !text(value.url, siteDocumentLimits.url)) return false;
  return httpsUrl(value.url) || (allowRelative && value.url.startsWith('/')
    && !value.url.startsWith('//') && !/[\s\\]/.test(value.url));
}

function isSiteBlock(value: unknown): value is SiteBlock {
  if (!record(value) || Object.keys(value).length !== 3 || !text(value.heading, siteDocumentLimits.title)) return false;
  if (value.kind === 'text') return text(value.body, siteDocumentLimits.body, true);
  return value.kind === 'links' && Array.isArray(value.links)
    && value.links.length <= siteDocumentLimits.links && value.links.every((link: unknown) => isSiteLink(link));
}

export function isSiteDocument(value: unknown): value is SiteDocument {
  if (!record(value) || !text(value.siteTitle, siteDocumentLimits.title)
    || !text(value.siteDescription, siteDocumentLimits.description, true)) return false;
  if (value.version === 2) {
    return Object.keys(value).length === 4 && Array.isArray(value.blocks)
      && value.blocks.length <= siteDocumentLimits.blocks && value.blocks.every(isSiteBlock);
  }
  return Object.keys(value).length === 3 && Array.isArray(value.tools)
    && value.tools.length <= siteDocumentLimits.links && value.tools.every((link: unknown) => isSiteLink(link, false));
}
