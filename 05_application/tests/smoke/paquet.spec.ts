import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

/** Sert fixtures/ sous /essai/ (le build de production ne contient aucune fixture). */
async function servirFixtures(page: Page): Promise<void> {
  const racine = fileURLToPath(new URL('../../fixtures/', import.meta.url));
  await page.route('**/essai/**', async route => {
    const chemin = new URL(route.request().url()).pathname.replace(/^.*\/essai\//, '');
    try {
      await route.fulfill({ status: 200, contentType: 'application/json', body: await readFile(racine + chemin, 'utf8') });
    } catch {
      await route.fulfill({ status: 404, body: 'introuvable' });
    }
  });
}

test('paquet fictif complet : bannière persistante, disponibilités, aucune erreur', async ({ page }, testInfo) => {
  const erreurs: string[] = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/complet/');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Paquet fictif chargé');
  await expect(page.locator('.banniere-fictive')).toContainText('Données fictives de démonstration');
  await expect(page.getByText('8 tronçon(s), 2 boisement(s), 2 scénario(s)')).toBeVisible();
  await expect(page.locator('tr[data-fonction="F13"] td').first()).toHaveText('Disponibles');
  await expect(page.locator('tr[data-fonction="F08"] td').first()).toHaveText('Indisponibles');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('paquet-complet.png'), fullPage: true });
  expect(erreurs).toEqual([]);
});

test('paquet de forme L2 sans indicateur : priorités indisponibles avec la raison', async ({ page }) => {
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/sans-indicateur/');
  await expect(page.locator('tr[data-fonction="F09"]')).toContainText('Indisponibles');
  await expect(page.locator('tr[data-fonction="F09"]')).toContainText('D01');
  await expect(page.locator('tr[data-fonction="F01"] td').first()).toHaveText('Disponibles');
});

test('paquet invalide : refusé avec message lisible, aucun tableau ni chiffre', async ({ page }, testInfo) => {
  await servirFixtures(page);
  await page.goto('/?paquet=essai/invalid/id-duplique/');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Paquet refusé');
  await expect(page.getByText(/présent plusieurs fois/)).toBeVisible();
  await expect(page.locator('table')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('paquet-refuse.png'), fullPage: true });
});

test('adresse externe refusée sans requête sortante', async ({ page }) => {
  const externes: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/')) externes.push(r.url()); });
  await page.goto('/?paquet=https://example.org/donnees/');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Adresse refusée');
  expect(externes).toEqual([]);
});
