import { expect, test } from '@playwright/test';

test('opens published articles and returns to the original category', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');

  const articleList = page.getByRole('region', { name: '記事', exact: true });
  const categories = await articleList.locator('section[id]').evaluateAll((sections) =>
    sections.map((section) => ({
      id: section.id,
      links: Array.from(section.querySelectorAll<HTMLAnchorElement>('a[href]'), (link) => ({
        path: link.getAttribute('href') ?? '',
        title: link.querySelector('h4')?.textContent ?? '',
      })),
    })),
  );

  const nav = page.getByRole('navigation', { name: '記事のカテゴリ' });
  await expect(nav).toHaveCount(categories.length > 1 ? 1 : 0);
  for (const { id, links } of categories) {
    const section = articleList.locator(`section[id=${JSON.stringify(id)}]`);
    if (categories.length > 1) {
      const categoryLink = nav.getByRole('link').and(page.locator(`[href=${JSON.stringify(`#${id}`)}]`));
      await categoryLink.click();
      await expect(page).toHaveURL(`/#${id}`);
    }

    for (const { path, title } of links) {
      await section.getByRole('link', { name: title }).click();
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();

      if (title === '条件付き確率とBayesの定理' || title === '桁落ちを避ける式変形') {
        await expect(page.locator('.katex-display')).toBeVisible();
      }
      if (title === '桁落ちを避ける式変形') {
        await expect(page.locator('pre code')).toContainText('5e-17');
        const demo = page.getByRole('group', { name: '桁落ちを試す' });
        const exponent = demo.getByLabel('10 の指数');
        const direct = demo.getByLabel('そのまま計算');
        const stable = demo.getByLabel('式変形して計算');
        await expect(exponent).toHaveValue('-16');
        await expect(direct).toHaveText('0');
        await expect(stable).toHaveText('5.000000e-17');
        const reference = demo.getByLabel('高精度の参照値');
        await expect(reference).toHaveText('4.9999999999999999e-17');
        await exponent.selectOption('-1');
        await expect(direct).toHaveText('4.880885e-2');
        await expect(stable).toHaveText('4.880885e-2');
        await expect(reference).toHaveText('4.8808848170151547e-2');
        const datasetUrl = await demo.getByRole('link', { name: '参照データ（JSON）' }).getAttribute('href');
        expect(datasetUrl).toBe('/data/cancellation-reference.json');
        const dataset = await page.request.get(datasetUrl!);
        expect(dataset.ok()).toBe(true);
        expect(await dataset.json()).toMatchObject({
          precisionDigits: 80,
          samples: expect.arrayContaining([{ exponent: -1, reference: '4.8808848170151547e-2' }]),
        });
      }

      await page.getByRole('link', { name: '記事一覧へ戻る' }).click();
      await expect(page).toHaveURL(`/#${id}`);
      await expect(section.getByRole('link', { name: title })).toBeVisible();
    }
  }
  expect(pageErrors).toEqual([]);
});

test('returns 404 for an unknown path', async ({ page }) => {
  const response = await page.goto('/__missing-e2e-page__/');
  expect(response?.status()).toBe(404);
});

test('returns 404 for a managed page or article without published content', async ({ request }) => {
  for (const path of ['/pages/missing/', '/articles/missing/']) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  }
});

test('serves the public API and disables the unconfigured editor API', async ({ request }) => {
  const publicResponse = await request.get('/api/site');
  expect(publicResponse.status()).toBe(200);
  expect(await publicResponse.json()).toBeNull();

  const editorResponse = await request.get('/api/editor/draft');
  expect(editorResponse.status()).toBe(503);
  expect(editorResponse.headers()['cache-control']).toBe('no-store');
});
