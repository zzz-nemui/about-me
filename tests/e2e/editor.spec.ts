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
