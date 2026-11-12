import { test, expect } from '@playwright/test';
import { ouvrirPanneau, voirCarte, revenirAuPanneau } from '../../aide-navigateur';
// Étape 12 — F09/F10 sur le pilote réel : valeurs d’écran = produit priorites.json, explications et réserves.
const TOP = 'drealnorm_haies_n2000_fr2502014_2016_l_061:6271';
const ZERO = 'drealnorm_haies_n2000_fr2502014_2016_l_061:100';
const sansNbsp = (s: string) => s.replace(/\s/gu, ' ');

test('priorités : panneau, liste classée, carte, fiche expliquée et zéro non disqualifiant', async ({ page, isMobile }, info) => {
  const erreurs: string[] = [];
  page.on('pageerror', e => erreurs.push(String(e)));
  await page.goto('/');
  await ouvrirPanneau(page,'cles');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Haies qui relient des bois', { exact: true }).click();
  const panneau = page.locator('details.priorites');
  await expect(panneau).toContainText('2 719 paires');
  expect(sansNbsp(await panneau.innerText())).toContain('397 haies en séparent au moins une, 15 123 haies aucune');
  await expect(panneau.locator('.liste-priorites li').first()).toContainText('rang 1');
  expect(sansNbsp(await panneau.locator('.liste-priorites li').first().innerText())).toContain('280 paires de bois (10,3 %)');
  await expect(panneau).toContainText('sans intérêt écologique');
  await expect(panneau).toContainText('D03');
  await panneau.getByText('Méthode et paramètres').click();
  await expect(panneau).toContainText('362a2c0c08848aa50dc2f9ebf91281024986fd85f4ddf388cd052acd18cba3f2');

  await page.getByRole('button', { name: 'Classer la liste par influence' }).click();
  await expect(page.getByRole('button', { name: 'Liste classée par influence' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.pied .compte').first()).toContainText('397');
  const premiere = page.locator('.zone-haies tbody tr').first();
  await expect(premiere.locator('button.lien-objet')).toHaveAttribute('data-id', TOP);
  expect(sansNbsp(await premiere.innerText())).toContain('280 paires (10,3 %)');

  await page.getByRole('checkbox', { name: /Mettre en évidence sur la carte/ }).check();
  if (isMobile) await voirCarte(page);
  await expect(page.locator('.legende-priorites')).toBeVisible();
  await page.screenshot({ path: info.outputPath('priorites-carte.png') });
  if (isMobile) await revenirAuPanneau(page);

  await ouvrirPanneau(page,'explorer');await premiere.locator('button.lien-objet').click();
  const fiche = page.locator('.fiche');
  await expect(page.locator('.fiche-titre')).toBeFocused();
  const explication = fiche.locator('.explication');
  await expect(explication).toContainText('Pourquoi cette haie ressort');
  expect(sansNbsp(await explication.innerText())).toContain('280 paires de bois sur 2 719 ne sont plus reliées');
  await expect(explication).toContainText('Rang 1 sur 39 niveaux');
  await explication.getByText('Données utilisées par chaque phrase').click();
  await expect(explication).toContainText(`priorites.json › valeurs[${TOP}].paires_perdues = 280`);
  await expect(fiche).not.toContainText('Supprimer');
  await explication.evaluate(e => e.scrollIntoView());
  await page.screenshot({ path: info.outputPath('priorites-fiche.png') });
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();

  const q = page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact' });
  await q.fill(ZERO); await q.press('Enter');
  await expect(fiche.locator('.explication')).toContainText('nulle dans ce calcul');
  await expect(fiche.locator('.explication')).toContainText('ne signifie pas qu’une haie est sans intérêt écologique');
  await expect(fiche.locator('.explication')).not.toContainText('Aucun autre chemin');
  expect(erreurs).toEqual([]);
});

test('priorités : indisponibles sur un millésime historique, retour à la référence', async ({ page }) => {
  await page.goto('/');
  await ouvrirPanneau(page,'historique');await page.getByText('Explorer les années', { exact: true }).click();
  await ouvrirPanneau(page,'historique');await page.getByRole('combobox', { name: 'Année de la carte', exact: true }).selectOption('2010');
  await expect(page.locator('.contexte')).toContainText('de 2010');
  await ouvrirPanneau(page,'cles');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Haies qui relient des bois', { exact: true }).click();
  await expect(page.locator('details.priorites')).toContainText('référence L2 2016');
  await ouvrirPanneau(page,'historique');await page.getByRole('combobox', { name: 'Année de la carte', exact: true }).selectOption('reference');
  await expect(page.locator('.contexte')).toHaveText('Carte des haies 2016 (DREAL Normandie) · zone d’étude : sud Pays d’Auge');
  await expect(page.locator('details.priorites')).toContainText('2 719 paires');
});
