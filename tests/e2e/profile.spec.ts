import { expect, test } from '@playwright/test';
import { profile } from '../../content/profile';

test('shows the configured profile on the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(profile.name);
  await expect(page.getByRole('heading', { level: 1, name: profile.name })).toBeVisible();
  await expect(page.getByText(profile.introduction, { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'サイト内ナビゲーション' }).getByRole('link', { name: '記事' }).click();
  await expect(page).toHaveURL('/#articles');
  await expect(page.getByRole('region', { name: '記事', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  for (const [heading, items] of [
    [profile.headings.experience, profile.experience],
    [profile.headings.skills, profile.skills],
    [profile.headings.projects, profile.projects],
    [profile.headings.interests, profile.interests],
  ] as const) {
    await expect(page.getByRole('heading', { level: 2, name: heading })).toHaveCount(items.length ? 1 : 0);
  }
});

test('lays out article categories for the viewport width', async ({ page, isMobile }) => {
  await page.goto('/');
  const articles = page.getByRole('region', { name: '記事', exact: true });
  const categories = articles.getByRole('heading', { level: 3 });
  await expect(categories).toHaveCount(2);
  const first = (await categories.nth(0).boundingBox())!;
  const second = (await categories.nth(1).boundingBox())!;

  if (isMobile) {
    expect(second.x).toBeCloseTo(first.x);
    expect(second.y).toBeGreaterThan(first.y);
  } else {
    expect(second.x).toBeGreaterThan(first.x);
    expect(second.y).toBeCloseTo(first.y);
  }
});

test('preserves the published site title and tools when returning from an article', async ({ page }) => {
  const siteTitle = 'Published site';
  const siteDescription = 'Published description';
  const toolTitle = '<b>Calculator</b>';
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


test('renders only the published blocks in their configured order', async ({ page }) => {
  await page.route('**/api/site', (route) => route.fulfill({
    json: {
      revision: 2,
      document: {
        version: 2,
        siteTitle: 'My custom page',
        siteDescription: 'Only published content is visible.',
        blocks: [
          { kind: 'links', heading: 'My references', links: [{ title: 'Resource', url: 'https://example.org/resource' }] },
          { kind: 'text', heading: 'Current interests', body: 'This is custom content.' },
        ],
      },
    },
  }));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'My custom page' })).toBeVisible();
  await expect(page.locator('main section[id] h2')).toHaveText(['My references', 'Current interests']);
  await expect(page.getByRole('link', { name: 'Resource', exact: true })).toHaveAttribute('href', 'https://example.org/resource');
  await expect(page.getByRole('heading', { level: 2, name: profile.headings.projects, exact: true })).toHaveCount(0);
});
