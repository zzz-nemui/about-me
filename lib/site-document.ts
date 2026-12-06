export type SiteDocument = {
  siteTitle: string;
  siteDescription: string;
  tools: { title: string; url: string }[];
};

const maxTools = 20;

export function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, maxLength: number, allowEmpty = false): value is string {
  return typeof value === 'string' && value.length <= maxLength && (allowEmpty || value.trim().length > 0);
}

function httpsUrl(value: unknown): boolean {
  if (!text(value, 2048) || !value.startsWith('https://') || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isSiteDocument(value: unknown): value is SiteDocument {
  return record(value)
    && Object.keys(value).length === 3
    && text(value.siteTitle, 120)
    && text(value.siteDescription, 320, true)
    && Array.isArray(value.tools)
    && value.tools.length <= maxTools
    && value.tools.every((tool: unknown) => record(tool) && Object.keys(tool).length === 2
      && text(tool.title, 120) && httpsUrl(tool.url));
}
