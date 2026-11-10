import { test, expect } from '@playwright/test';
import { servirFixtures, ouvrirPanneau, voirCarte, revenirAuPanneau } from '../../aide-navigateur';

test('homonymes, clavier, secteur vide ≠ indisponible, retour pilote', async ({ page }, info) => {
  await servirFixtures(page); await page.goto('/?paquet=essai/valid/secteurs/');
  const recherche = page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact', exact:true });
  await ouvrirPanneau(page,'explorer');await recherche.fill('ecole');
  await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(2);
  await recherche.press('ArrowDown'); await recherche.press('ArrowDown'); await recherche.press('Enter');
  const chiffres = page.getByRole('region', { name: 'Chiffres du secteur' });
  await expect(chiffres).toContainText('partielle');
  await expect(chiffres).toContainText('non calculé');
  await expect(chiffres).toContainText('0');
  await expect(page.getByText('Aucun tronçon ne correspond', { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('secteur-partiel.png') });
  await page.getByRole('button', { name: 'Revenir aux chiffres du pilote' }).click();
  await expect(chiffres).toContainText('Pilote fictif');
  await ouvrirPanneau(page,'explorer');await recherche.fill('École'); await recherche.press('Escape');
  await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(0);
  await ouvrirPanneau(page,'explorer');await recherche.fill('inconnu'); await recherche.press('Enter');
  await expect(page.getByText(/Aucune correspondance dans les données/)).toBeVisible();
  await expect(chiffres).toContainText('Pilote fictif');
  await ouvrirPanneau(page,'explorer');await recherche.fill('fixture_haies:1'); await recherche.press('Enter');
  await expect(page.locator('.fiche-identifiant')).toContainText('fixture_haies:1');
  await expect(page.getByRole('note').filter({ hasText: 'fictives' })).toBeVisible();
});

test('statistiques réelles indépendantes du zoom et retour au pilote', async ({ page, isMobile }, info) => {
  await page.goto('/');
  const chiffres = page.getByRole('region', { name: 'Chiffres du secteur' });
  await expect(chiffres).toContainText('Pilote H11');
  const avant = await chiffres.textContent();
  if (isMobile) await voirCarte(page);
  await page.getByRole('button', { name: 'Zoom avant' }).click();
  if (isMobile) await revenirAuPanneau(page);
  expect(await chiffres.textContent()).toBe(avant);
  await ouvrirPanneau(page,'explorer');await page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact', exact:true }).fill('61002');
  const options = page.getByRole('listbox').getByRole('option');
  await expect(options).toHaveCount(1);
  await options.first().click();
  await expect(chiffres).toContainText('Almenêches');
  await expect(chiffres).toContainText('partielle');
  await expect(page.locator('.leaflet-zoom-anim')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('secteur-reel.png') });
});
