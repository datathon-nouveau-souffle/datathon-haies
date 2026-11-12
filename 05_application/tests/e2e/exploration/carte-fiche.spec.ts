/**
 * Étape 4 — parcours d’exploration : charger, voir, sélectionner (liste ↔ carte), lire la fiche,
 * fermer, retrouver le cadrage. Données : fixture fictive `valid/complet`.
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { RACINE_FIXTURES, positionApresCadrage, servirFixtures, voirCarte, revenirAuPanneau } from '../../aide-navigateur';

type Pos = [number, number];
const lire = (f: string) => JSON.parse(readFileSync(`${RACINE_FIXTURES}valid/complet/${f}`, 'utf8')) as { features: { properties: { id: string }; geometry: { coordinates: unknown } }[] };
const troncons = lire('troncons.geojson').features;
const tous: Pos[] = [...troncons, ...lire('boisements.geojson').features].flatMap(f => (JSON.stringify(f.geometry.coordinates).match(/-?\d+\.\d+,-?\d+\.\d+/g) ?? []).map(s => s.split(',').map(Number) as Pos));
const EMPRISE = [Math.min(...tous.map(p => p[0])), Math.min(...tous.map(p => p[1])), Math.max(...tous.map(p => p[0])), Math.max(...tous.map(p => p[1]))] as const;
const milieu = (id: string): Pos => {
  const c = troncons.find(f => f.properties.id === id)!.geometry.coordinates as Pos[];
  return [(c[0]![0] + c[1]![0]) / 2, (c[0]![1] + c[1]![1]) / 2];
};

const liste = (page: Page) => page.getByRole('table', { name: /^Tronçons/ });
const titreFiche = (page: Page) => page.locator('.fiche-titre');
const carte = (page: Page) => page.locator('.carte-leaflet');
const transformCarte = (page: Page) => page.locator('.leaflet-map-pane').evaluate(e => getComputedStyle(e).transform);

async function ouvrir(page: Page): Promise<void> {
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/complet/');
  await expect(liste(page)).toBeVisible();
}

async function montrerCarte(page: Page, isMobile: boolean): Promise<void> {
  if (isMobile) await voirCarte(page);
  await expect(page.locator('.leaflet-overlay-pane canvas')).toBeVisible();
  await page.waitForTimeout(400); // fin de l’animation de cadrage
}

async function cliquerSurHaie(page: Page, id: string, decalage = 0): Promise<void> {
  const boite = (await carte(page).boundingBox())!;
  const p = positionApresCadrage(EMPRISE, boite, milieu(id));
  await page.mouse.click(boite.x + p.x, boite.y + p.y + decalage);
}

test('liste → fiche → fermeture : même ID, focus rendu au déclencheur, null « non calculé »', async ({ page }) => {
  await ouvrir(page);
  const bouton = liste(page).getByRole('button', { name: 'fixture_haies:5', exact:true });
  await bouton.click();
  await expect(titreFiche(page)).toHaveText('Croissillon fixture_haies:5');
  await expect(titreFiche(page)).toBeFocused();
  await expect(page.locator('.fiche')).toContainText('Présente dans la référence 2016');
  await expect(page.locator('.fiche dd.valeur-absente').first()).toHaveText('non calculée');
  await expect(page.locator('.fiche')).toContainText('non calculé');
  await expect(page.getByRole('note')).toContainText('Données fictives');
  await page.keyboard.press('Escape');
  await expect(titreFiche(page)).toHaveCount(0);
  await expect(liste(page).getByRole('button', { name: 'fixture_haies:5', exact:true })).toBeFocused();
});

test('« 0 (calculé) » distinct de « non calculé » ; sélection rapide sans fiche périmée', async ({ page }) => {
  await ouvrir(page);
  await liste(page).getByRole('button', { name: 'fixture_haies:4', exact:true }).click();
  await expect(page.locator('.fiche')).toContainText('0 (calculé)');
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await liste(page).getByRole('button', { name: 'fixture_haies:1', exact:true }).click();
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await liste(page).getByRole('button', { name: 'fixture_haies:2', exact:true }).click();
  await expect(titreFiche(page)).toHaveText('Haie fixture_haies:2');
  await expect(page.locator('.fiche')).toHaveCount(1);
});

test('clic sur la carte → fiche du même ID ; clic à 4 px de la haie accepté ; cadrage conservé', async ({ page, isMobile }) => {
  await ouvrir(page);
  await montrerCarte(page, isMobile);
  const avant = await transformCarte(page);
  await cliquerSurHaie(page, 'fixture_haies:1', 4);
  await expect(titreFiche(page)).toHaveText('Haie fixture_haies:1');
  if (isMobile) {
    // Mobile : la fiche s’ouvre en plein écran par-dessus la carte.
    await expect(page.locator('.fiche-flottante')).toBeInViewport({ ratio: 0.9 });
    await page.getByRole('button', { name: 'Fermer la fiche' }).click();
    await expect(carte(page)).toBeVisible();
  } else {
    expect(await transformCarte(page)).toBe(avant);
    await page.getByRole('button', { name: 'Fermer la fiche' }).click();
    await expect(carte(page)).toBeFocused();
  }
  expect(await transformCarte(page)).toBe(avant);
});

test('sélection depuis la liste visible sur la carte ; boisement cliquable', async ({ page, isMobile }) => {
  test.skip(isMobile, 'liste et carte côte à côte sur ordinateur');
  await ouvrir(page);
  await montrerCarte(page, false);
  await liste(page).getByRole('button', { name: 'fixture_haies:3', exact:true }).click();
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  const boite = (await carte(page).boundingBox())!;
  const p = positionApresCadrage(EMPRISE, boite, [0.47, 48.67]);
  await page.mouse.click(boite.x + p.x, boite.y + p.y);
  await expect(titreFiche(page)).toHaveText('Boisement fixture_bois:1');
  await expect(page.locator('.fiche')).toContainText('Composante de réseau');
});

test('retour au cadrage initial après déplacement au clavier', async ({ page, isMobile }) => {
  await ouvrir(page);
  await montrerCarte(page, isMobile);
  const initial = await transformCarte(page);
  await carte(page).focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Equal');
  await page.waitForTimeout(400);
  expect(await transformCarte(page)).not.toBe(initial);
  await page.getByRole('button', { name: 'Recentrer sur le pilote' }).click();
  await page.waitForTimeout(500);
  await expect(page.locator('.leaflet-control-scale-line')).toBeVisible();
  // Le cadrage initial est retrouvé : la haie est de nouveau à la position calculée pour ce cadrage.
  await cliquerSurHaie(page, 'fixture_haies:2');
  await expect(titreFiche(page)).toHaveText('Haie fixture_haies:2');
});

test('fond distant : aucune requête par défaut ; bloqué → message, couches toujours là', async ({ page, isMobile }) => {
  const externes: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/')) externes.push(r.url()); });
  await page.route('https://data.geopf.fr/**', r => r.abort('blockedbyclient'));
  await ouvrir(page);
  await montrerCarte(page, isMobile);
  expect(externes).toEqual([]);
  await expect(page.getByText('Sans fond de carte : aucune requête externe.')).toBeVisible();
  await page.getByRole('button', { name: 'Fond IGN' }).click();
  await expect(page.getByText('Fond IGN indisponible : les haies et boisements restent affichés.')).toBeVisible();
  await expect(page.locator('.leaflet-overlay-pane canvas')).toBeVisible();
  if (isMobile) await voirCarte(page);
  await cliquerSurHaie(page, 'fixture_haies:2');
  await expect(titreFiche(page)).toHaveText('Haie fixture_haies:2');
});

test('réseau associé et sélection personnelle depuis la fiche', async ({ page }) => {
  await ouvrir(page);
  await liste(page).getByRole('button', { name: 'fixture_haies:4', exact:true }).click();
  await page.getByRole('button', { name: 'Ajouter à ma sélection' }).click();
  await expect(page.getByRole('button', { name: 'Retirer de ma sélection' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Ma sélection : 1')).toBeVisible();
  await page.locator('.fiche-flottante').getByRole('tab',{name:'Expert',exact:true}).click();
  await page.getByRole('button', { name: 'Voir le réseau associé' }).click();
  await expect(liste(page).locator('tbody tr')).toHaveCount(1);
  await expect(page.getByRole('status').filter({ hasText: 'sur 8' })).toHaveText('1 haie sur 8');
});

test('captures du parcours (bureau et mobile)', async ({ page, isMobile }, info) => {
  await ouvrir(page);
  await montrerCarte(page, isMobile);
  await page.screenshot({ path: info.outputPath('carte.png') });
  if (isMobile) await revenirAuPanneau(page);
  await liste(page).getByRole('button', { name: 'fixture_haies:1', exact:true }).click();
  await page.screenshot({ path: info.outputPath('fiche.png') });
});

test('la légende affiche et masque indépendamment les haies et les croissillons', async ({ page, isMobile }) => {
  await ouvrir(page);
  await montrerCarte(page, isMobile);
  await page.getByText('Légende des couches', { exact: true }).click();
  const canvas = page.locator('.leaflet-overlay-pane canvas');
  const tous = await canvas.screenshot();
  const haies = page.getByRole('button', { name: 'Masquer Haies', exact: true });
  const croisillons = page.getByRole('button', { name: 'Masquer Croissillons', exact: true });

  await haies.click();
  const haiesMasquees = page.getByRole('button', { name: 'Afficher Haies', exact: true });
  await expect(haiesMasquees).toHaveAttribute('aria-pressed', 'false');
  await expect(croisillons).toHaveAttribute('aria-pressed', 'true');
  const sansHaies = await canvas.screenshot();
  expect(sansHaies.equals(tous)).toBe(false);

  await croisillons.click();
  await expect(page.getByRole('button', { name: 'Afficher Croissillons', exact: true })).toHaveAttribute('aria-pressed', 'false');
  expect((await canvas.screenshot()).equals(sansHaies)).toBe(false);

  await haiesMasquees.click();
  await expect(haies).toHaveAttribute('aria-pressed', 'true');
});
