/** Aides Playwright communes : fixtures servies depuis le disque (le build n’en contient aucune). */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';

export const RACINE_FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));

/** Sert fixtures/ sous /essai/ ; 404 si le fichier n’existe pas. */
export async function servirFixtures(page: Page): Promise<void> {
  await page.route('**/essai/**', async route => {
    const chemin = new URL(route.request().url()).pathname.replace(/^.*\/essai\//, '');
    try {
      await route.fulfill({ status: 200, contentType: 'application/json', body: await readFile(RACINE_FIXTURES + chemin, 'utf8') });
    } catch {
      await route.fulfill({ status: 404, body: 'introuvable' });
    }
  });
}

/** Projection Web Mercator (zoom 0 = 256 px), identique à celle de Leaflet. */
const merc = (lon: number, lat: number): [number, number] => {
  const s = Math.sin((lat * Math.PI) / 180);
  return [((lon + 180) / 360) * 256, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256];
};

/**
 * Position écran d’un point après `fitBounds(emprise, { padding: 24 })` (zoomSnap 1),
 * calculée comme Leaflet : zoom entier maximal qui contient l’emprise, centre au milieu projeté.
 */
export function positionApresCadrage(emprise: readonly [number, number, number, number], taille: { width: number; height: number }, point: readonly [number, number]): { x: number; y: number } {
  const [o, s, e, n] = emprise;
  const [x0, y1] = merc(o, s);
  const [x1, y0] = merc(e, n);
  const echelle = Math.min((taille.width - 48) / (x1 - x0), (taille.height - 48) / (y1 - y0));
  const z = Math.min(19, Math.floor(Math.log2(echelle)));
  const k = 2 ** z;
  const [px, py] = merc(point[0], point[1]);
  return { x: taille.width / 2 + (px - (x0 + x1) / 2) * k, y: taille.height / 2 + (py - (y0 + y1) / 2) * k };
}

/** Navigation option B : ouvre un panneau du rail (sur mobile, Sources et Hors connexion passent par « Plus »). */
export type Panneau = 'explorer' | 'cles' | 'restaurer' | 'historique' | 'selection' | 'couches' | 'sources' | 'offline';
export async function ouvrirPanneau(page: Page, id: Panneau): Promise<void> {
  const b = page.locator(`nav.rail button.rail-entree[data-panneau="${id}"]`);
  await page.locator('nav.rail').waitFor();
  const plus = page.locator('nav.rail .rail-plus');
  if (!(await b.isVisible()) && (await plus.isVisible())) await plus.click();
  const devantFiche = await page.locator('.app[data-premier="fiche"] .fiche-flottante:not([hidden])').count() > 0 && await plus.isVisible();
  if ((await b.getAttribute('aria-expanded')) !== 'true' || devantFiche) await b.click();
}

/** Mobile : montrer la carte entière (ferme la feuille). Bureau : la carte est toujours visible. */
export async function voirCarte(page: Page): Promise<void> {
  const fermer = page.getByRole('button', { name: 'Fermer le panneau' });
  if (await fermer.isVisible()) await fermer.click();
}

/** Mobile : après voirCarte, rouvre le panneau qui était ouvert (ancien bouton « Liste »). */
export async function revenirAuPanneau(page: Page): Promise<void> {
  const id = await page.locator('#panneau').getAttribute('data-dernier');
  if (id && !(await page.locator('#panneau').isVisible())) await ouvrirPanneau(page, id as Panneau);
}

/** Ouvre un panneau puis s’assure que sa section (summary) est dépliée, sans la replier si elle l’est déjà. */
export async function ouvrirSection(page: Page, id: Panneau, titre: string, options?: { exact?: boolean }): Promise<void> {
  await ouvrirPanneau(page, id);
  const resume = page.getByText(titre, options).locator('xpath=ancestor-or-self::summary').first();
  if (!(await resume.evaluate(e => (e.parentElement as HTMLDetailsElement).open))) await resume.click();
}
