import { expect, test } from '@playwright/test';
import { profile } from '../../content/profile';

test('ホームに設定したプロフィールを表示する', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(profile.name);
  await expect(page.getByRole('heading', { level: 1, name: profile.name })).toBeVisible();
  await expect(page.getByText(profile.introduction, { exact: true })).toBeVisible();
  for (const [heading, items] of [
    ['経験', profile.experience],
    ['知識・技術', profile.skills],
    ['制作物', profile.projects],
    ['関心', profile.interests],
  ] as const) {
    await expect(page.getByRole('heading', { level: 2, name: heading })).toHaveCount(items.length ? 1 : 0);
  }
});
