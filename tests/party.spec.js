import { test, expect } from '@playwright/test';

const baseURL = process.env.PARTY_URL || 'http://127.0.0.1:4173/?v=158';

test.describe('party drink smoke checks', () => {
  test('homepage loads without fatal errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    await expect(page.getByText('今晚喝点啥').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('poker section is reachable on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /扑克/ }).first().click();
    await expect(page.getByText('德州扑克').first()).toBeVisible();
  });
});
