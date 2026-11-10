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
  await expect(message).toContainText('Vue : 1947 à gauche, 2016 à droite');
  await expect(page.locator('.contexte')).toContainText('2016'); // l’état courant ne change pas
  await expect(page.getByRole('combobox', { name: 'Trier les résultats' })).toHaveValue('longueur-croissante');
  await expect(page.locator('.partage-annee--gauche')).toHaveText('1947');
  const poignee = page.getByRole('slider', { name: 'Position du partage entre les deux années' });
  if (await poignee.isVisible()) {
    await poignee.focus();
    await page.keyboard.press('ArrowRight');
    await expect(poignee).toHaveAttribute('aria-valuenow', '55');
    await page.keyboard.press('Home');
    await expect(poignee).toHaveAttribute('aria-valuenow', '0');
  } else {
    // Mobile : pas de partage d’écran, bascule d’année.
    await page.getByRole('button', { name: 'Voir 2016' }).click();
    await expect(page.getByRole('button', { name: 'Voir 2016' })).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Masquer : Comparaison 1947 | 2016' }).click();
  await expect(page.locator('.partage')).toBeHidden();
});

test('Historique : comparer 2010 avec 2016, tableau réel par année, arrêt', async ({ page }) => {
  await page.goto('/');
  await ouvrirPanneau(page, 'historique');
  const bloc = page.locator('.comparer-annees');
  await expect(bloc).toContainText('18 195');
  await expect(bloc).toContainText('15 057');
  await bloc.getByRole('combobox', { name: 'Année à comparer avec 2016' }).selectOption('2010');
  await bloc.getByRole('button', { name: 'Comparer avec 2016' }).click();
  await expect(bloc.getByRole('status')).toContainText('2010 à gauche, 2016 à droite');
  await expect(page.locator('.partage-annee--gauche')).toHaveText('2010');
  await expect(page.locator('.contexte')).toContainText('2016');
  await bloc.getByRole('button', { name: 'Arrêter la comparaison' }).click();
  await expect(page.locator('.partage-annee--gauche')).toBeHidden();
  await expect(page.getByRole('button', { name: /Masquer : Comparaison/ })).toHaveCount(0);
});
