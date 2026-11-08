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
