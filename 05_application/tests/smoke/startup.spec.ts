import { expect, test } from '@playwright/test';

test('écran d’accueil (?accueil) : styles, sans erreur ni service distant', async ({ page }, testInfo) => {
  const errors: string[] = [];
  const externalRequests: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('request', request => {
    if (!request.url().startsWith('http://127.0.0.1:4173/')) externalRequests.push(request.url());
  });
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto('/?accueil');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Comprendre les connexions du bocage');
  await expect(page.getByText('Aucune carte ni donnée d’analyse n’est affichée à ce stade.')).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(247, 248, 246)');
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(36, 49, 46)');
  await expect(page.locator('section')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('demarrage.png'), fullPage: true });
  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});
