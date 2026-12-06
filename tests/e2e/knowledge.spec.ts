import { expect, test } from '@playwright/test';

test('公開されている記事を開き、元のカテゴリへ戻る', async ({ page }) => {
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
      }

      await page.getByRole('link', { name: '記事一覧へ戻る' }).click();
      await expect(page).toHaveURL(`/#${id}`);
      await expect(section.getByRole('link', { name: title })).toBeVisible();
    }
  }
  expect(pageErrors).toEqual([]);
});

test('存在しないパスは 404 を返す', async ({ page }) => {
  const response = await page.goto('/__missing-e2e-page__/');
  expect(response?.status()).toBe(404);
});
