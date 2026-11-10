/**
 * Écran F — vues de démo sur le pilote réel : chaque vue dit ce qui a changé et ce qui reste inchangé.
 * Valeurs attendues reprises du handoff (Haie 6271 = 188 m, 280 paires sur 2 719).
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { ouvrirPanneau } from '../../aide-navigateur';

const COPIE = fileURLToPath(new URL('../../../public/data/troncons.geojson', import.meta.url));
test.skip(!existsSync(COPIE), 'public/data absent : lancer npm run donnees');

test('vues de démo : commune, haie n° 1, pilote, puis 1947 avec message conservé', async ({ page }) => {
  await page.goto('/');
  const vue = (nom: string) => page.locator('.vue-demo', { hasText: nom });
  const message = page.locator('.vues-message');
  await expect(vue('Pilote entier')).toContainText('15 520 tronçons');

  await vue('Almenêches').click();
  await expect(message).toContainText('Vue : Almenêches');
  await expect(message).toContainText('Filtres et sélection inchangés.');
  await expect(page.locator('.tableau-secteur')).toContainText('Almenêches');

  await vue('Haie n° 1').click();
  await expect(page.locator('.fiche-titre')).toHaveText('Haie 6271');
  await expect(page.locator('.zone-fiche')).toContainText('188');
  await expect(page.locator('.zone-fiche')).toContainText('280 paires de bois sur 2 719');
  await expect(message).toContainText('première du classement des haies clés');

  // Un filtre actif est signalé, pas effacé.
  await ouvrirPanneau(page, 'explorer');
  await page.getByRole('combobox', { name: 'Trier les résultats' }).selectOption('longueur-croissante');
  await vue('Pilote entier').click();
  await expect(message).toContainText('Vos filtres restent actifs');
  await expect(page.getByRole('combobox', { name: 'Trier les résultats' })).toHaveValue('longueur-croissante');

  await vue('1947 contre 2016').click();
  await expect(page.locator('.contexte')).toContainText('1947');
  await expect(message).toContainText('Vue : clichés de 1947');
  await expect(message).toContainText('annule la fiche, le secteur et les filtres');
});
