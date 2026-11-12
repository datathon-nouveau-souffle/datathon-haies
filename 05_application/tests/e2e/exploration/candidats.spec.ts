import { test, expect } from '@playwright/test';
import { servirFixtures, ouvrirPanneau, voirCarte, revenirAuPanneau } from '../../aide-navigateur';
// Étape 13 — F12 sur fixtures : panneau candidats, statut, réserves D02, surlignage, chaîne multi-tronçons.
const sansNbsp = (s: string) => s.replace(/\s/gu, ' ');

test('candidats : panneau, statuts, réserves, mise en évidence et liaison entière', async ({ page, isMobile }, info) => {
  const erreurs: string[] = [];
  page.on('pageerror', e => erreurs.push(String(e)));
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/candidats/');
  await page.waitForSelector('.tableau');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Liaisons candidates à restaurer', { exact: true }).click();
  const panneau = page.locator('details.candidats');
  await expect(panneau).toContainText('pas des disparitions prouvées');
  expect(sansNbsp(await panneau.locator('.chiffres-candidats').innerText())).toContain('2 liaisons à examiner');
  await expect(panneau).toContainText('Un tracé ancien n’est pas une parcelle disponible');
  await expect(panneau).toContainText('ne décrit pas le terrain actuel');
  // cas écartés repliés, avec raison
  await panneau.getByText(/Cas indéterminés et tracés maintenus/).click();
  await expect(panneau.locator('.candidats-ecartes')).toContainText('ambiguë');
  await expect(panneau.locator('.candidats-ecartes')).toContainText('maintenu');
  // méthode
  await panneau.getByText('Méthode et paramètres', { exact: true }).click();
  await expect(panneau.locator('.methode-candidats')).toContainText('socle EPSG:2154');

  await page.getByRole('checkbox', { name: /Mettre en évidence les liaisons candidates/ }).check();
  if (isMobile) await voirCarte(page);
  await expect(page.locator('.legende-candidats')).toBeVisible();
  await page.screenshot({ path: info.outputPath('candidats-carte.png') });
  if (isMobile) await revenirAuPanneau(page);

  // candidat multi-tronçons : gain non calculé, traçabilité source, montrer sur la carte
  const multi = panneau.locator('.liste-candidats details.candidat').nth(1);
  await multi.locator('summary').click();
  await expect(multi).toContainText('non calculé');
  await expect(multi).toContainText('fixture_1947:1');
  await multi.getByRole('button', { name: 'Montrer sur la carte' }).click();
  expect(erreurs).toEqual([]);
});

test('candidats réels C1 : bilan complet et lecture progressive par année', async ({ page }) => {
  await page.goto('/');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Liaisons candidates à restaurer', { exact: true }).click();
  const pan = page.locator('details.candidats');
  expect(sansNbsp(await pan.locator('.chiffres-candidats').innerText())).toContain('6 224 liaisons');
  expect(sansNbsp(await pan.locator('.chiffres-candidats').innerText())).toContain('28 525 tracés maintenus');
  await expect(pan.locator('.liste-candidats details.candidat')).toHaveCount(50);
  await pan.locator('.liste-candidats').getByRole('button', {name:'Afficher 50 tracés de plus'}).click();
  await expect(pan.locator('.liste-candidats details.candidat')).toHaveCount(100);
  await pan.getByRole('combobox', {name:'Année source — liste-candidats'}).selectOption('2010');
  await expect(pan.locator('.liste-candidats details.candidat')).toHaveCount(50);
  await expect(pan.locator('.liste-candidats')).toContainText('50 / 614');
});
