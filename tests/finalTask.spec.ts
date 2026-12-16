import { test, expect } from '../fixtures/baseTest';

test('smoke: home page loads without ads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Automation Exercise/);
  await expect(page.locator('ins.adsbygoogle iframe')).toHaveCount(0);
});