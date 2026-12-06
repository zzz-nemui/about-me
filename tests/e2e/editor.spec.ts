import { expect, test } from '@playwright/test';
import type { SiteDocument } from '../../lib/site-document.ts';

test('saves a draft, reloads it, previews it and publishes the saved revision', async ({ page }) => {
  type Snapshot = { revision: number; document: SiteDocument };
  let draft: Snapshot | null = null;
  let published: Snapshot | null = null;

  await page.route('**/api/editor/draft', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: draft });
      return;
    }
    const body = route.request().postDataJSON() as { revision: number; document: SiteDocument };
    expect(body.revision).toBe(draft?.revision ?? 0);
    draft = { revision: body.revision + 1, document: body.document };
    await route.fulfill({ json: { revision: draft.revision } });
  });
  await page.route('**/api/editor/publish', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ revision: draft?.revision });
    published = draft;
    await route.fulfill({ json: { revision: draft?.revision } });
  });

  await page.goto('/editor/');
  await expect(page).toHaveTitle('サイトを編集');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await page.getByRole('textbox', { name: 'サイト名' }).fill('Draft site');
  await page.getByRole('textbox', { name: 'サイトの説明' }).fill('My interests and projects.');
  await page.getByRole('button', { name: 'テキストを追加' }).click();
  await page.getByRole('textbox', { name: 'セクションの見出し' }).fill('Current work');
  await page.getByRole('textbox', { name: '本文' }).fill('I am studying numerical computing.');
  await page.getByRole('button', { name: 'リンク一覧を追加' }).click();
  const links = page.getByRole('group', { name: '2. リンク一覧' });
  await links.getByRole('textbox', { name: 'セクションの見出し' }).fill('My toolbox');
  await links.getByRole('button', { name: 'リンクを追加' }).click();
  await links.getByRole('textbox', { name: 'リンク名' }).fill('<b>Calculator</b>');
  await links.getByRole('textbox', { name: 'リンク先' }).fill('https://example.org/calculator');
  await links.getByRole('button', { name: '上へ移動' }).click();
  await expect(page.getByRole('button', { name: '公開する' })).toBeDisabled();

  const preview = page.getByRole('region', { name: 'プレビュー' });
  await expect(preview.getByRole('heading', { name: 'Draft site' })).toBeVisible();
  await expect(preview.locator('section[id] h2')).toHaveText(['My toolbox', 'Current work']);
  const tool = preview.getByRole('link', { name: '<b>Calculator</b>' });
  await expect(tool).toHaveAttribute('href', 'https://example.org/calculator');
  await expect(tool.locator('b')).toHaveCount(0);

  await page.getByRole('button', { name: '下書きを保存' }).click();
  await expect(page.getByRole('status')).toHaveText('下書きを保存しました。');
  expect(published).toBeNull();

  await page.reload();
  await expect(page.getByRole('textbox', { name: 'サイト名' })).toHaveValue('Draft site');
  await page.getByRole('button', { name: '公開する' }).click();
  await expect(page.getByRole('status')).toHaveText('公開しました。');
  expect(published).toMatchObject({ revision: 1, document: { version: 2, siteTitle: 'Draft site', blocks: [
    { kind: 'links', heading: 'My toolbox', links: [{ title: '<b>Calculator</b>', url: 'https://example.org/calculator' }] },
    { kind: 'text', heading: 'Current work', body: 'I am studying numerical computing.' },
  ] } });
});

test('keeps unsaved edits when a different tab has saved first', async ({ page }) => {
  await page.route('**/api/editor/draft', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: null });
    } else {
      await route.fulfill({ status: 409, json: { error: 'revision_conflict' } });
    }
  });
  await page.goto('/editor/');
  const title = page.getByRole('textbox', { name: 'サイト名' });
  await title.fill('Unsaved edit');
  await page.getByRole('button', { name: '下書きを保存' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('別の画面');
  await expect(title).toHaveValue('Unsaved edit');
  await expect(page.getByRole('button', { name: '公開する' })).toBeDisabled();
});

test('adds, previews, and publishes managed pages and articles', async ({ page }) => {
  const home: SiteDocument = { version: 2, siteTitle: 'Example site', siteDescription: '', blocks: [] };
  let draft: { revision: number; document: SiteDocument } = { revision: 1, document: home };
  let published: typeof draft | null = null;

  await page.route('**/api/editor/draft', async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: draft });
    const { revision, document } = route.request().postDataJSON() as typeof draft;
    expect(revision).toBe(draft.revision);
    draft = { revision: revision + 1, document };
    return route.fulfill({ json: { revision: draft.revision } });
  });
  await page.route('**/api/editor/publish', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ revision: draft.revision });
    published = draft;
    await route.fulfill({ json: { revision: draft.revision } });
  });

  await page.goto('/editor/');
  const preview = page.getByRole('region', { name: 'プレビュー' });
  const selector = page.getByRole('combobox', { name: '編集対象' });
  for (const [add, title, slug] of [
    ['ページを追加', 'Example page', 'example-page'],
    ['記事を追加', 'Example article', 'example-article'],
  ] as const) {
    await page.getByRole('button', { name: add, exact: true }).click();
    await page.getByRole('textbox', { name: 'タイトル', exact: true }).fill(title);
    await page.getByRole('textbox', { name: 'URL スラッグ' }).fill(slug);
    await page.getByRole('button', { name: 'テキストを追加' }).click();
    await page.getByRole('textbox', { name: 'セクションの見出し' }).fill('Overview');
    await page.getByRole('textbox', { name: '本文' }).fill('Example body.');
    await expect(preview.getByRole('heading', { name: title })).toBeVisible();
    await expect(preview.getByText('Example body.')).toBeVisible();
  }

  await page.getByRole('button', { name: '下書きを保存' }).click();
  await expect(page.getByRole('status')).toHaveText('下書きを保存しました。');
  expect(published).toBeNull();
  await page.reload();
  await selector.selectOption({ label: 'Example page' });
  await expect(page.getByRole('textbox', { name: 'URL スラッグ' })).toHaveValue('example-page');
  await expect(preview.getByText('/pages/example-page/', { exact: true })).toBeVisible();
  await expect(preview.getByText('Example body.')).toBeVisible();
  await page.getByRole('button', { name: '公開する' }).click();
  await expect(page.getByRole('status')).toHaveText('公開しました。');
  expect(published).toMatchObject({
    revision: 2,
    document: {
      ...home,
      version: 3,
      pages: [{ slug: 'example-page', title: 'Example page' }],
      articles: [{ slug: 'example-article', title: 'Example article' }],
    },
  });
});

test('adds and publishes built-in and external tool cards', async ({ page }) => {
  let saved: SiteDocument | null = null;
  let published: SiteDocument | null = null;
  await page.route('**/api/editor/draft', async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: null });
    saved = (route.request().postDataJSON() as { document: SiteDocument }).document;
    return route.fulfill({ json: { revision: 1 } });
  });
  await page.route('**/api/editor/publish', async (route) => {
    published = saved;
    return route.fulfill({ json: { revision: 1 } });
  });
  await page.context().route('**/api/site', (route) => route.fulfill({ json: published && { revision: 1, document: published } }));

  await page.goto('/editor/');
  await page.getByRole('button', { name: '組み込みツールを追加' }).click();
  const builtIn = page.getByRole('group', { name: '1. 組み込みツール' });
  await builtIn.getByRole('textbox', { name: 'セクションの見出し' }).fill('Numerical demo');
  await page.getByRole('button', { name: '外部ツールを追加' }).click();
  const external = page.getByRole('group', { name: '2. 外部ツール' });
  await external.getByRole('textbox', { name: 'セクションの見出し' }).fill('Resource finder');
  await external.getByRole('textbox', { name: 'リンク名' }).fill('Open resource finder');
  const url = external.getByRole('textbox', { name: 'リンク先' });
  await url.fill('http://example.org/finder');
  await expect(page.getByRole('button', { name: '下書きを保存' })).toBeDisabled();
  await url.fill('https://example.org/finder');

  const preview = page.getByRole('region', { name: 'プレビュー' });
  await expect(preview.getByRole('group', { name: '桁落ちを試す' })).toBeVisible();
  await expect(preview.getByRole('link', { name: 'Open resource finder' })).toHaveAttribute('href', 'https://example.org/finder');
  await page.getByRole('button', { name: '下書きを保存' }).click();
  await expect(page.getByRole('status', { name: '', exact: true })).toHaveText('下書きを保存しました。');

  const visitor = await page.context().newPage();
  const publicResponse = visitor.waitForResponse((response) => new URL(response.url()).pathname === '/api/site');
  await visitor.goto('/');
  expect(await (await publicResponse).json()).toBeNull();
  await expect(visitor.getByRole('heading', { name: 'Numerical demo' })).toHaveCount(0);

  await page.getByRole('button', { name: '公開する' }).click();
  await expect(page.getByRole('status', { name: '', exact: true })).toHaveText('公開しました。');
  await visitor.reload();
  await expect(visitor.getByRole('heading', { name: 'Numerical demo' })).toBeVisible();
  const tool = visitor.getByRole('group', { name: '桁落ちを試す' });
  await tool.getByRole('combobox', { name: '10 の指数' }).selectOption('-1');
  await expect(tool.getByRole('status', { name: 'そのまま計算' })).not.toHaveText('0');
  await expect(visitor.getByRole('link', { name: 'Open resource finder' })).toHaveAttribute('href', 'https://example.org/finder');
});
