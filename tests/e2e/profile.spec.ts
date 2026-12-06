import { expect, test } from '@playwright/test';
import { profile } from '../../content/profile';

test('ホームに設定したプロフィールを表示する', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(profile.name);
  await expect(page.getByRole('heading', { level: 1, name: profile.name })).toBeVisible();
  await expect(page.getByText(profile.introduction, { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'サイト内ナビゲーション' }).getByRole('link', { name: '記事' }).click();
  await expect(page).toHaveURL('/#articles');
  await expect(page.getByRole('region', { name: '記事', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  for (const [heading, items] of [
    ['経験', profile.experience],
    ['知識・技術', profile.skills],
    ['制作物', profile.projects],
    ['関心', profile.interests],
  ] as const) {
    await expect(page.getByRole('heading', { level: 2, name: heading })).toHaveCount(items.length ? 1 : 0);
  }
});

test('公開サイト名とツールを表示し、記事から戻っても維持する', async ({ page }) => {
  const siteTitle = '公開されたサイト';
  const siteDescription = '公開された説明';
  const toolTitle = '<b>計算ツール</b>';
  await page.route('**/api/site', (route) => route.fulfill({
    json: {
      revision: 1,
      document: {
        siteTitle,
        siteDescription,
        tools: [{ title: toolTitle, url: 'https://example.org/calculator' }],
      },
    },
  }));

  await page.goto('/');
  const tools = page.getByRole('region', { name: 'ツール' });
  const tool = tools.getByRole('link', { name: toolTitle });
  await expect(page).toHaveTitle(siteTitle);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', siteDescription);
  await expect(tool).toBeVisible();
  await expect(tool.locator('b')).toHaveCount(0);

  const article = page.getByRole('region', { name: '記事', exact: true }).locator('section[id] a').first();
  await article.click();
  await page.getByRole('link', { name: '記事一覧へ戻る' }).click();
  await expect(tool).toBeVisible();
  await expect(page).toHaveTitle(siteTitle);
});


test('公開されたページ構成だけを指定順に表示する', async ({ page }) => {
  await page.route('**/api/site', (route) => route.fulfill({
    json: {
      revision: 2,
      document: {
        version: 2,
        siteTitle: '私が組み立てたページ',
        siteDescription: '公開した内容だけを表示します。',
        blocks: [
          { kind: 'links', heading: '私の参考資料', links: [{ title: '資料', url: 'https://example.org/resource' }] },
          { kind: 'text', heading: '今の関心', body: '自由に入力した内容です。' },
        ],
      },
    },
  }));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: '私が組み立てたページ' })).toBeVisible();
  await expect(page.locator('main section[id] h2')).toHaveText(['私の参考資料', '今の関心']);
  await expect(page.getByRole('link', { name: '資料', exact: true })).toHaveAttribute('href', 'https://example.org/resource');
  await expect(page.getByRole('heading', { level: 2, name: '制作物', exact: true })).toHaveCount(0);
});
