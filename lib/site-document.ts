export type SiteLink = { title: string; url: string };

export type SiteBlock =
  | { kind: 'text'; heading: string; body: string }
  | { kind: 'links'; heading: string; links: SiteLink[] }
  | { kind: 'built-in-tool'; heading: string; description: string; tool: 'cancellation' }
  | { kind: 'external-tool'; heading: string; description: string; link: SiteLink };

type SiteMetadata = { siteTitle: string; siteDescription: string };

export type ManagedEntry = {
  id: string;
  slug: string;
  title: string;
  description: string;
  blocks: SiteBlock[];
};

type ManagedSiteDocument = {
  version: 3;
  pages: ManagedEntry[];
  articles: ManagedEntry[];
};

export type LayoutDocument = SiteMetadata & { blocks: SiteBlock[] } & ({ version: 2 } | ManagedSiteDocument);
export type SiteDocument = LayoutDocument | (SiteMetadata & { tools: SiteLink[] });

export const siteDocumentLimits = {
  title: 120,
  description: 320,
  body: 4000,
  url: 2048,
  links: 20,
  blocks: 20,
  entriesPerCollection: 20,
  entryKey: 64,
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
  if (!record(value) || !text(value.heading, siteDocumentLimits.title)) return false;
  const fieldCount = Object.keys(value).length;
  switch (value.kind) {
    case 'text':
      return fieldCount === 3 && text(value.body, siteDocumentLimits.body, true);
    case 'links':
      return fieldCount === 3 && Array.isArray(value.links)
        && value.links.length <= siteDocumentLimits.links && value.links.every((link: unknown) => isSiteLink(link));
    case 'built-in-tool':
      return fieldCount === 4 && value.tool === 'cancellation' && text(value.description, siteDocumentLimits.description, true);
    case 'external-tool':
      return fieldCount === 4 && text(value.description, siteDocumentLimits.description, true) && isSiteLink(value.link, false);
    default:
      return false;
  }
}

function isBlockList(value: unknown): value is SiteBlock[] {
  return Array.isArray(value) && value.length <= siteDocumentLimits.blocks && value.every(isSiteBlock);
}

function isEntryKey(value: unknown): value is string {
  return text(value, siteDocumentLimits.entryKey) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function isManagedCollection(value: unknown, ids: Set<string>): value is ManagedEntry[] {
  if (!Array.isArray(value) || value.length > siteDocumentLimits.entriesPerCollection) return false;

  const slugs = new Set<string>();
  for (const entry of value) {
    if (!record(entry) || Object.keys(entry).length !== 5
      || !isEntryKey(entry.id) || ids.has(entry.id)
      || !isEntryKey(entry.slug) || slugs.has(entry.slug)
      || !text(entry.title, siteDocumentLimits.title)
      || !text(entry.description, siteDocumentLimits.description, true)
      || !isBlockList(entry.blocks)) return false;

    ids.add(entry.id);
    slugs.add(entry.slug);
  }
  return true;
}

export function isSiteDocument(value: unknown): value is SiteDocument {
  if (!record(value) || !text(value.siteTitle, siteDocumentLimits.title)
    || !text(value.siteDescription, siteDocumentLimits.description, true)) return false;
  if (value.version === 2) {
    return Object.keys(value).length === 4 && isBlockList(value.blocks);
  }
  if (value.version === 3) {
    const ids = new Set<string>();
    return Object.keys(value).length === 6 && isBlockList(value.blocks)
      && isManagedCollection(value.pages, ids) && isManagedCollection(value.articles, ids);
  }
  return Object.keys(value).length === 3 && Array.isArray(value.tools)
    && value.tools.length <= siteDocumentLimits.links && value.tools.every((link: unknown) => isSiteLink(link, false));
}
