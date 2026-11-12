/**
 * Étape 5 — pilote réel par défaut : copie d’affichage `public/data/` générée par `npm run donnees`
 * depuis les exports L2 (H11 DREAL 2016). Ignoré si la copie n’existe pas (développement sur fixtures).
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { ouvrirPanneau } from '../../aide-navigateur';

const COPIE = fileURLToPath(new URL('../../../public/data/troncons.geojson', import.meta.url));
test.skip(!existsSync(COPIE), 'public/data absent : lancer npm run donnees');

test('ouvre la carte du pilote avec le fond IGN et le panneau replié', async ({ page }, info) => {
  const erreurs: string[] = [];
  const externes: string[] = [];
  await page.route('https://data.geopf.fr/**', r => r.fulfill({contentType:'image/png', body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0S8AAAAASUVORK5CYII=', 'base64')}));
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) erreurs.push(`${r.status()} ${r.url()}`); });
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/')) externes.push(r.url()); });
  await page.goto('/');
  await expect(page.getByRole('status').filter({ hasText: 'haies sur' })).toHaveText('15 520 haies sur 15 520', { timeout: 20_000 });
  await expect(page.getByRole('note').filter({ hasText: 'fictives' })).toHaveCount(0);
  await expect(page.getByText('Carte des haies 2016 (DREAL Normandie)')).toBeVisible();
  await expect(page.locator('.leaflet-overlay-pane canvas')).toBeAttached();
  await expect(page.locator('#panneau')).toBeHidden();
  await expect(page.getByRole('button',{name:'Fond IGN',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.leaflet-tile-loaded').first()).toBeAttached();
  await page.screenshot({ path: info.outputPath('pilote-reel.png') });
  expect(erreurs).toEqual([]);
  expect(externes.length).toBeGreaterThan(0);
  expect(externes.every(url => url.startsWith('https://data.geopf.fr/'))).toBe(true);
});

test('fiche réelle → source et licence ; définitions identiques à l’onglet Données', async ({ page }) => {
  await page.goto('/');
  await ouvrirPanneau(page, 'explorer');
  const liste = page.getByRole('table', { name: /^Tronçons/ });
  await liste.getByRole('button').first().click();
  await expect(page.locator('.fiche')).toContainText('Licence Ouverte 2.0');
  // Étape 12 : dpc reste null ; la fiche renvoie à l’influence structurelle D01, publiée à part.
  await expect(page.locator('.fiche')).toContainText('non calculé (D01 a retenu l’influence structurelle, expliquée ci-dessous)');
  await page.locator('.fiche-definitions summary').click();
  const defFiche = await page.locator('.fiche-definitions dd').first().textContent();
  await page.getByRole('button', { name: 'Voir la source et la licence' }).click();
  const source = page.locator('#source-H11');
  await expect(source).toBeFocused();
  await expect(source).toContainText('Licence Ouverte 2.0');
  await expect(source).toContainText('Année de la carte2016');
  await expect(source).toContainText('Récupération2026-11-07');
  await expect(page.locator('#definition-troncon + dd')).toHaveText(defFiche ?? '');
  await expect(page.getByText(/Source non documentée/)).toHaveCount(0);
});

test('les sources des couches restent accessibles depuis le panneau Sources', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Légende des couches', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sources des couches', exact: true })).toHaveCount(0);
  await ouvrirPanneau(page, 'sources');
  await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();
  await expect(page.getByRole('heading', { name: 'Sources des couches' })).toBeVisible();
  await expect(page.locator('#source-fond-ign')).toContainText('activé au démarrage en ligne');
});
