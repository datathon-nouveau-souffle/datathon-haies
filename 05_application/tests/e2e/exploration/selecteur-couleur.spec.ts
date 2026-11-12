import { test, expect } from '@playwright/test';
import { ouvrirPanneau, voirCarte } from '../../aide-navigateur';
// Sélecteur « Colorer les haies selon : » : bascule, légende, persistance, désactivation 1947/2010.
test('sélecteur de couleur : bascule, légende, persistance et désactivation hors 2016', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', e => erreurs.push(String(e)));
  await page.goto('/');
  const note = page.getByRole('radio', { name: /Note de la haie/ });
  const liaisons = page.getByRole('radio', { name: /Liaisons coupées si elle disparaît/ });
  await expect(page.getByText('Colorer les haies selon :')).toBeVisible();
  await expect(note).toBeChecked();

  await liaisons.check();
  await expect(liaisons).toBeChecked();
  const legende = page.locator('.legende-couleurs');
  await expect(legende).toContainText('Liaisons coupées si elle disparaît');
  await expect(legende).toContainText('21 et plus');
  await expect(legende).toBeVisible();

  // Le mode persiste après ouverture d'un panneau et retour à la carte.
  await ouvrirPanneau(page, 'cles');
  await voirCarte(page);
  await expect(liaisons).toBeChecked();

  await note.check();
  await expect(legende).toContainText('Note de la haie');

  // 1947 et 2010 : sélecteur désactivé avec explication.
  await ouvrirPanneau(page, 'historique');
  await page.getByRole('combobox', { name: 'Année de la carte', exact: true }).selectOption('1947');
  await voirCarte(page);
  await expect(liaisons).toBeDisabled();
  await expect(page.getByText('Les deux indicateurs sont calculés sur la carte de 2016.')).toBeVisible();
  expect(erreurs).toEqual([]);
});
