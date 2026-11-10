/**
 * Étape 5 — pilote réel par défaut : copie d’affichage `public/data/` générée par `npm run donnees`
 * depuis les exports L2 (H11 DREAL 2016). Ignoré si la copie n’existe pas (développement sur fixtures).
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { voirCarte } from '../../aide-navigateur';

const COPIE = fileURLToPath(new URL('../../../public/data/troncons.geojson', import.meta.url));
test.skip(!existsSync(COPIE), 'public/data absent : lancer npm run donnees');

test('ouvre le pilote réel par défaut, sans service distant ni erreur', async ({ page }, info) => {
  const erreurs: string[] = [];
  const externes: string[] = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) erreurs.push(`${r.status()} ${r.url()}`); });
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/')) externes.push(r.url()); });
  await page.goto('/');
  await expect(page.getByRole('status').filter({ hasText: 'tronçons sur' })).toHaveText('15 520 tronçons sur 15 520', { timeout: 20_000 });
  await expect(page.getByRole('note').filter({ hasText: 'fictives' })).toHaveCount(0);
  await expect(page.getByText('H11 DREAL, état 2016')).toBeVisible();
  await expect(page.locator('.leaflet-overlay-pane canvas')).toBeAttached();
  await page.screenshot({ path: info.outputPath('pilote-reel.png') });
  expect(erreurs).toEqual([]);
  expect(externes).toEqual([]);
});

test('fiche réelle → source et licence ; définitions identiques à l’onglet Données', async ({ page }) => {
  await page.goto('/');
  const liste = page.getByRole('table', { name: /^Tronçons/ });
  await liste.getByRole('button').first().click();
  await expect(page.locator('.fiche')).toContainText('Licence Ouverte 2.0');
  // Étape 12 : dpc reste null ; la fiche renvoie à l’influence structurelle D01, publiée à part.
  await expect(page.locator('.fiche')).toContainText('non calculé (l’influence sur les liaisons entre bois est expliquée ci-dessous)');
  await page.locator('.fiche-definitions summary').click();
  const defFiche = await page.locator('.fiche-definitions dd').first().textContent();
  await page.getByRole('button', { name: 'Voir la source et la licence' }).click();
  const source = page.locator('#source-H11');
  await expect(source).toBeFocused();
  await expect(source).toContainText('Licence Ouverte 2.0 (lecture documentée)');
  await expect(source).toContainText('Millésime observé2016');
  await expect(source).toContainText('Récupération2026-11-07');
  await expect(source).toContainText('Copie d’affichage : coordonnées arrondies');
  await expect(page.locator('#definition-troncon + dd')).toHaveText(defFiche ?? '');
  await expect(page.getByText(/Source non documentée/)).toHaveCount(0);
});

test('légende → sources des couches', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await voirCarte(page);
  await page.getByRole('button', { name: 'Sources des couches' }).click();
  await expect(page.getByRole('heading', { name: 'Sources des couches' })).toBeFocused();
  await expect(page.locator('#source-fond-ign')).toContainText('désactivé par défaut');
});
