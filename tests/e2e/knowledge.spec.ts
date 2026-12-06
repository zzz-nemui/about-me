import { expect, test } from '@playwright/test';

const articles = [
  {
    category: 'numerical-computing',
    categoryTitle: '数値計算',
    slug: 'numerical-stability',
    title: '桁落ちを避ける式変形',
    codeExample: '5e-17',
  },
  {
    category: 'mathematical-foundations',
    categoryTitle: '数理の基礎',
    slug: 'bayes-theorem',
    title: '条件付き確率とBayesの定理',
  },
];

for (const { category, categoryTitle, slug, title, codeExample } of articles) {
  test(`カテゴリから「${title}」を開き一覧へ戻る`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto('/');
    await page.getByRole('navigation', { name: '記事のカテゴリ' })
      .getByRole('link', { name: categoryTitle, exact: true }).click();
    await expect(page).toHaveURL(`/#${category}`);

    const section = page.locator(`#${category}`);
    await section.getByRole('link', { name: title }).click();
    await expect(page).toHaveURL(`/knowledge/${category}/${slug}/`);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.locator('.katex-display')).toBeVisible();
    if (codeExample) {
      const code = page.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText(codeExample);
    }

    await page.getByRole('link', { name: '記事一覧へ戻る' }).click();
    await expect(page).toHaveURL(`/#${category}`);
    await expect(section.getByRole('heading', { name: categoryTitle })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
}

test('存在しない記事は 404 を返す', async ({ page }) => {
  const response = await page.goto('/knowledge/numerical-computing/missing/');
  expect(response?.status()).toBe(404);
});
