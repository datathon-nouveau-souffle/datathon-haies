import { expect, test, type Page } from '@playwright/test';
import { servirFixtures, ouvrirPanneau, voirCarte } from '../aide-navigateur';

function surveillerErreurs(page: Page): string[] {
  const erreurs: string[] = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  return erreurs;
}

const liste = (page: Page) => page.getByRole('table', { name: /^Tronçons/ });

const pasDeDebordement = (page: Page): Promise<boolean> => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test('paquet fictif : disposition, bannière, liste, recherche, onglet Données', async ({ page, isMobile }, testInfo) => {
  const erreurs = surveillerErreurs(page);
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/complet/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Haies du bocage');
  await expect(page.getByRole('note')).toContainText('Données fictives de démonstration');
  await expect(liste(page).locator('tbody tr')).toHaveCount(8);
  await expect(page.getByRole('status').filter({ hasText: 'sur 8' })).toHaveText('8 tronçons sur 8');
  await expect(liste(page).locator('tbody tr').filter({ has: page.getByRole('button', { name: 'Croissillon 5', exact: true }) }).locator('td').nth(2)).toHaveText('non calculé');

  await ouvrirPanneau(page,'explorer');await page.getByRole('searchbox', { name: 'Filtrer les identifiants de haie' }).fill('candidats');
  await expect(liste(page).locator('tbody tr')).toHaveCount(2);
  await ouvrirPanneau(page,'explorer');await page.getByRole('searchbox', { name: 'Filtrer les identifiants de haie' }).fill('zzz');
  await expect(page.getByRole('heading', { name: 'Aucun tronçon ne correspond' })).toBeVisible();
  await page.getByRole('button', { name: 'Retirer les filtres' }).click();
  await expect(liste(page).locator('tbody tr')).toHaveCount(8);
  await page.getByRole('checkbox', { name: 'Croissillons' }).check();
  await expect(liste(page).locator('tbody tr')).toHaveCount(1);
  await page.getByRole('checkbox', { name: 'Croissillons' }).uncheck();

  expect(await pasDeDebordement(page)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('app-liste.png') });

  await ouvrirPanneau(page,'sources');
  await expect(page.locator('nav.rail button[data-panneau="sources"]')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('tr[data-fonction="F13"] td').first()).toHaveText('Disponibles');
  await expect(page.locator('tr[data-fonction="F08"] td').first()).toHaveText('Indisponibles');

  if (isMobile) {
    // Mobile : la carte reste derrière la feuille ; la fermer montre la carte entière.
    await voirCarte(page);
    await expect(page.locator('.lateral')).toBeHidden();
  }
  // Légende limitée aux couches actives : l’hydrographie non cochée n’y figure pas.
  await expect(page.getByRole('list', { name: 'Légende de la carte' })).toContainText('Haie existante');
  await expect(page.getByRole('list', { name: 'Légende de la carte' })).not.toContainText('Hydrographie');
  await expect(page.locator('.leaflet-overlay-pane canvas')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('app-carte.png') });
  expect(erreurs).toEqual([]);
});

test('clavier : lien d’évitement, rail aux flèches, Échap rend le focus, focus visible', async ({ page, isMobile }) => {
  test.skip(isMobile, 'parcours clavier contrôlé sur ordinateur');
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/complet/');
  await expect(liste(page)).toBeVisible();
  await page.keyboard.press('Tab');
  const evitement = page.getByRole('link', { name: 'Aller au panneau' });
  await expect(evitement).toBeFocused();
  await expect(evitement).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#panneau')).toBeFocused();
  const entree = (id: string) => page.locator(`nav.rail button[data-panneau="${id}"]`);
  await entree('explorer').focus();
  const ombre = await entree('explorer').evaluate(e => getComputedStyle(e).boxShadow);
  expect(ombre).not.toBe('none');
  await page.keyboard.press('ArrowDown');
  await expect(entree('cles')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(entree('offline')).toBeFocused(); // boucle : dernière entrée
  await page.keyboard.press('Enter');
  await expect(entree('offline')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#titre-panneau')).toHaveText('Hors connexion');
  await page.keyboard.press('Escape');
  await expect(page.locator('#panneau')).toBeHidden();
  await expect(entree('offline')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(entree('explorer')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(entree('explorer')).toHaveAttribute('aria-expanded', 'true');
  // Ordre de tabulation dans le panneau : bouton Fermer, puis le premier contrôle de la section ouverte.
  await page.getByRole('button', { name: 'Fermer le panneau' }).focus();
  await page.keyboard.press('Tab');
  // Explorer commence par les vues de démo.
  await expect(page.locator('.vue-demo').first()).toBeFocused();
  await entree('cles').focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Fermer le panneau' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByText('Haies qui relient des bois', {exact:true})).toBeFocused();
  // Section dépliée d’office, sans commande dans ce jeu d’essai : la tabulation suivante atteint la section d’après.
  await page.keyboard.press('Tab');
  await expect(page.getByText('Sensibilité aux raccords', {exact:true})).toBeFocused();
});

test('forme L2 sans indicateur : dPC « non calculé », priorités indisponibles (D01)', async ({ page }) => {
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/sans-indicateur/');
  await expect(liste(page).locator('tbody tr').first().locator('td').nth(2)).toHaveText('non calculé');
  await expect(page.getByRole('note')).toBeVisible();
  await ouvrirPanneau(page,'sources');
  await expect(page.locator('tr[data-fonction="F09"]')).toContainText('influence structurelle');
});

test('paquet invalide : alerte lisible, aucun tableau ni chiffre', async ({ page }, testInfo) => {
  await servirFixtures(page);
  await page.goto('/?paquet=essai/invalid/id-duplique/');
  await expect(page.getByRole('alert')).toContainText('Données refusées');
  await expect(page.getByText(/présent plusieurs fois/)).toBeVisible();
  await expect(page.locator('.tableau')).toHaveCount(0);
  await expect(page.getByRole('note')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('app-refuse.png') });
});

test('échec réseau : message et bouton Réessayer', async ({ page }) => {
  await page.route('**/essai/**', route => route.abort('internetdisconnected'));
  await page.goto('/?paquet=essai/valid/complet/');
  await expect(page.getByRole('alert')).toContainText('Données non chargées');
  await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible();
});

test('adresse externe refusée sans requête sortante', async ({ page }) => {
  const externes: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/')) externes.push(r.url()); });
  await page.goto('/?paquet=https://example.org/donnees/');
  await expect(page.getByRole('alert')).toContainText('Adresse refusée');
  expect(externes).toEqual([]);
});

test('impression : contrôles masqués, bannière fictive et provenance conservées', async ({ page, isMobile }) => {
  test.skip(isMobile, 'une impression suffit');
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/complet/');
  await expect(liste(page)).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('note')).toBeVisible();
  await expect(page.getByRole('searchbox')).toBeHidden();
  await expect(page.locator('.zone-carte')).toBeHidden();
  await expect(page.getByText('Projection de calcul EPSG:2154', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
});

test('galerie des composants : tous les états, sans erreur', async ({ page }, testInfo) => {
  const erreurs = surveillerErreurs(page);
  await page.goto('/?composants');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Composants de base');
  for (const t of ['Boutons', 'Champ et filtres', 'Onglets', 'Légende', 'Tableau', 'États']) await expect(page.getByRole('heading', { name: t, level: 2 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Scénario indisponible' })).toBeDisabled();
  await expect(page.getByRole('alert')).toContainText('Données non chargées');
  expect(await pasDeDebordement(page)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('galerie.png'), fullPage: true });
  expect(erreurs).toEqual([]);
});
