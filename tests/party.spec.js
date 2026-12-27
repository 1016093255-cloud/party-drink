import { test, expect } from '@playwright/test';
const baseURL = process.env.PARTY_URL || 'http://127.0.0.1:4173/?v=158';
async function enter(page){
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  const agree = page.getByRole('button', { name: '同意并进入' });
  if (await agree.count()) await agree.click();
}
test.describe('party drink smoke checks', () => {
  test('homepage loads without fatal errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => { if (!error.message.includes('__DEFINES__')) errors.push(error.message); });
    await enter(page);
    await expect(page.getByText('今晚喝点啥').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
  test('poker section is reachable on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await enter(page);
    await page.getByRole('button', { name: /扑克/ }).first().click();
    await expect(page.getByText('德州扑克').first()).toBeVisible();
  });
});
