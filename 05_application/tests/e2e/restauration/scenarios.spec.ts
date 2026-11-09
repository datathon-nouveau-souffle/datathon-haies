import { test, expect } from '@playwright/test';
import { servirFixtures } from '../../aide-navigateur';
// Étape 14 — F13 sur fixture : sélection, bascule réversible, tronçon ajouté, remise à zéro.

test('scénario : bascule référence/résultat réversible, valeurs, ajout et remise à zéro', async ({ page, isMobile }, info) => {
  const erreurs: string[] = [];
  page.on('pageerror', e => erreurs.push(String(e)));
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/complet/');
  await page.waitForSelector('.tableau');
  await page.getByText('Scénarios de restauration', { exact: true }).click();
  const pan = page.locator('details.scenarios');
  const choix = page.getByRole('combobox', { name: 'Choisir un scénario de restauration' });
  await expect(choix.locator('option')).toHaveCount(2); // invite + 1 restauration, le retrait n'est pas proposé
  await expect(pan).toContainText('scénario de retrait non proposé');
  await choix.selectOption('fixture_restauration_0');
  const avant = page.getByRole('button', { name: 'Référence', exact: true });
  const apres = page.getByRole('button', { name: 'Avec la liaison', exact: true });
  await expect(avant).toHaveAttribute('aria-pressed', 'true');
  await expect(pan.locator('.etat-scenario')).toContainText('la liaison n’est pas dessinée');
  await expect(pan).toContainText('Donnée fictive de démonstration');
  await expect(pan).toContainText('1,09');
  await apres.click();
  await expect(apres).toHaveAttribute('aria-pressed', 'true');
  await expect(apres).toBeFocused();
  await expect(pan.locator('.etat-scenario')).toContainText('pas un état observé');
  if (isMobile) await page.getByRole('button', { name: 'Carte', exact: true }).click();
  await page.screenshot({ path: info.outputPath('scenario-apres.png') });
  if (isMobile) await page.getByRole('button', { name: 'Liste', exact: true }).click();
  await avant.click();
  await expect(avant).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Ajouter le scénario à ma sélection' }).click();
  await expect(page.getByRole('button', { name: 'Scénario dans ma sélection' })).toBeVisible();
  await pan.locator('.liste-ajouts button.lien-objet').click();
  await expect(page.locator('.fiche-titre')).toContainText('fixture_candidats:0');
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await page.getByRole('button', { name: 'Remettre à zéro' }).click();
  await expect(choix).toHaveValue('');
  await expect(pan.locator('.etat-scenario')).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

test('scénarios : pilote réel sans scénario, état expliqué et carte conservée', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.getByText('Scénarios de restauration', { exact: true }).click();
  await expect(page.locator('details.scenarios')).toContainText('Aucun scénario précalculé');
  if (isMobile) await page.getByRole('button', { name: 'Carte', exact: true }).click();
  await expect(page.locator('.leaflet-container')).toBeVisible();
});
