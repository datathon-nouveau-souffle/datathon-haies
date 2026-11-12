import { test, expect } from '@playwright/test';
import { servirFixtures, ouvrirPanneau, voirCarte, revenirAuPanneau } from '../../aide-navigateur';
// Étape 14 — F13 sur fixture : sélection, bascule réversible, tronçon ajouté, remise à zéro.

test('scénario : bascule référence/résultat réversible, valeurs, ajout et remise à zéro', async ({ page, isMobile }, info) => {
  const erreurs: string[] = [];
  page.on('pageerror', e => erreurs.push(String(e)));
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/complet/');
  await page.waitForSelector('.tableau');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios de restauration', { exact: true }).click();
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
  if (isMobile) await voirCarte(page);
  await page.screenshot({ path: info.outputPath('scenario-apres.png') });
  if (isMobile) await revenirAuPanneau(page);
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

test('scénarios réels C1 : 13 liaisons, bascule et sélection sans changer le cliché', async ({ page, isMobile }, info) => {
  await page.goto('/');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios de restauration', { exact: true }).click();
  const pan=page.locator('details.scenarios');
  const choix=pan.getByRole('combobox', {name:'Choisir un scénario de restauration'});
  await expect(choix.locator('option')).toHaveCount(14);
  const id=await choix.locator('option').nth(1).getAttribute('value');
  await choix.selectOption(id!);
  await expect(pan).toContainText('Paires de bois reliées');
  await expect(pan).toContainText('H11_haies_');
  await expect(pan).toContainText('ne pas additionner les gains');
  await pan.getByRole('button', {name:'Avec la liaison',exact:true}).click();
  await expect(pan.locator('.etat-scenario')).toContainText('1 liaison historique ajoutée');
  await pan.getByRole('button', {name:'Ajouter le scénario à ma sélection',exact:true}).click();
  await expect(pan.getByRole('button', {name:'Scénario dans ma sélection'})).toBeVisible();
  await page.screenshot({path:info.outputPath('c1-scenario-reel.png')});
  if(isMobile)await voirCarte(page);
  await expect(page.locator('.legende-restauration')).toBeVisible();
  await expect(page.locator('.leaflet-control-scale-line').first()).not.toContainText('km');
  await page.screenshot({path:info.outputPath('c1-scenario-carte.png')});
  if (isMobile) await revenirAuPanneau(page);
  await ouvrirPanneau(page,'restaurer');await pan.getByRole('button', {name:'Référence',exact:true}).click();
  await expect(pan.locator('.etat-scenario')).toContainText('la liaison n’est pas dessinée');
  await expect(page.locator('.legende-restauration')).toHaveCount(0);
  await pan.getByRole('button', {name:'Remettre à zéro'}).click();
  await expect(choix).toHaveValue('');
  if (isMobile) await voirCarte(page);
  await expect(page.locator('.leaflet-container')).toBeVisible();
});

test('scénario choisi avant le chargement de la carte : tracé et cadrage appliqués à son arrivée', async ({ page, isMobile }) => {
  test.skip(isMobile, 'sur mobile, la carte est montrée par le bouton Carte, qui réapplique déjà le scénario');
  let liberer: () => void = () => {};
  const attente = new Promise<void>(r => { liberer = r; });
  await page.route('**/assets/adaptateur-leaflet-*.js', async route => { await attente; await route.continue(); });
  await page.goto('/');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios de restauration', { exact: true }).click();
  const pan = page.locator('details.scenarios');
  const choix = pan.getByRole('combobox', { name: 'Choisir un scénario de restauration' });
  await expect(choix.locator('option')).toHaveCount(14);
  await choix.selectOption((await choix.locator('option').nth(1).getAttribute('value'))!);
  await pan.getByRole('button', { name: 'Avec la liaison', exact: true }).click();
  await expect(page.locator('.leaflet-container')).toHaveCount(0);
  liberer();
  await expect(page.locator('.legende-restauration')).toBeVisible();
  await expect(page.locator('.leaflet-control-scale-line').first()).not.toContainText('km');
});

test('scénario choisi pendant une animation de zoom : cadrage appliqué, pas ignoré', async ({ page, isMobile }) => {
  test.skip(isMobile, 'liste et carte alternées sur mobile ; couvert par le parcours réel');
  await page.goto('/');
  await expect(page.locator('.leaflet-control-scale-line').first()).toContainText('km');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios de restauration', { exact: true }).click();
  const choix = page.locator('details.scenarios').getByRole('combobox', { name: 'Choisir un scénario de restauration' });
  await expect(choix.locator('option')).toHaveCount(14);
  const id = (await choix.locator('option').nth(2).getAttribute('value'))!;
  await page.getByRole('button', { name: 'Zoom arrière' }).click();
  await choix.selectOption(id);
  await expect(page.locator('.leaflet-control-scale-line').first()).not.toContainText('km');
});
