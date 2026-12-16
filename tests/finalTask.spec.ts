import { test, expect } from '../fixtures/baseTest';
import { generateUser, generateCard } from '../utils/testData';

test('smoke: home page loads without ads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Automation Exercise/);
  await expect(page.locator('ins.adsbygoogle iframe')).toHaveCount(0);
});



test('temp: generateUser produces unique data', async () => {
  const a = generateUser();
  const b = generateUser();
  console.log(a, generateCard(a.name));
  expect(a.email).not.toBe(b.email);
});