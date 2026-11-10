/**
 * A1 « Colorer selon » sur le pilote réel : légende 1 / 17 / 280 paires, puce de rappel, retour au trait uniforme.
 * Aucune note fictive : seule l’influence calculée est proposée.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { ouvrirPanneau } from '../../aide-navigateur';

const COPIE = fileURLToPath(new URL('../../../public/data/troncons.geojson', import.meta.url));
test.skip(!existsSync(COPIE), 'public/data absent : lancer npm run donnees');

test('colorer selon l’influence : légende, épaisseur, puce et retour', async ({ page }) => {
  await page.goto('/');
  await ouvrirPanneau(page, 'cles');
  const legende = page.locator('.legende-coloration');
  await expect(legende).toBeHidden();
  await page.getByLabel('Influence sur les liaisons entre bois').check();
  await expect(legende).toBeVisible();
  await expect(legende.locator('.rampe-bornes')).toHaveText(/1\s*17\s*280 paires/);
  await expect(legende).toContainText('0 paire (calculé)');
  await expect(legende).toContainText('Non calculé (≠ 0)');
  await expect(legende).toContainText('trait plus épais');
  await page.getByLabel('Épaisseur selon la valeur').uncheck();
  await expect(legende).not.toContainText('trait plus épais');
  const puce = page.getByRole('button', { name: 'Masquer : Coloré selon : influence' });
  await expect(puce).toBeVisible();
  await puce.click();
  await expect(legende).toBeHidden();
  await expect(page.getByLabel('Rien (trait uniforme)')).toBeChecked();
  await expect(puce).toHaveCount(0);
});
