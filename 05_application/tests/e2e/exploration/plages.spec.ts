/**
 * A2 — filtres par plage sur le pilote réel : curseurs au clavier, focus conservé, compteur, puce de retrait.
 * 397 haies séparent au moins une paire de bois (référence du panneau Haies clés).
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const COPIE = fileURLToPath(new URL('../../../public/data/troncons.geojson', import.meta.url));
test.skip(!existsSync(COPIE), 'public/data absent : lancer npm run donnees');

test('plage d’influence au clavier : 397 haies, focus conservé, puce de retrait', async ({ page }) => {
  await page.goto('/');
  const bloc = page.locator('.plage[data-plage="influence"]');
  await expect(bloc).toContainText('15 123 haies (97 %)');
  const min = page.getByRole('slider', { name: 'Paires de bois séparées : classe minimale' });
  await min.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.pied .compte').first()).toHaveText('397 tronçons sur 15 520');
  await expect(min).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(min).toHaveValue('2');
  const puce = page.getByRole('button', { name: 'Retirer le filtre Paires séparées ≥ 6' });
  await expect(puce).toBeVisible();
  await puce.click();
  await expect(page.locator('.pied .compte').first()).toHaveText('15 520 tronçons sur 15 520');
});
