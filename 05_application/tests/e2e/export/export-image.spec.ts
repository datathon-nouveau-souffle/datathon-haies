/**
 * Écran G — export image sur le pilote réel : fenêtre modale, aperçu, PNG aux dimensions choisies,
 * Échap ferme et rend le focus. Le fond IGN n’est jamais demandé.
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { ouvrirPanneau } from '../../aide-navigateur';

const COPIE = fileURLToPath(new URL('../../../public/data/troncons.geojson', import.meta.url));
test.skip(!existsSync(COPIE), 'public/data absent : lancer npm run donnees');

test('export image : aperçu, PNG 1600 × 1000 puis A4, aucune tuile distante', async ({ page, isMobile }) => {
  test.skip(isMobile, 'contrôlé sur ordinateur');
  const distantes: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1')) distantes.push(r.url()); });
  await page.goto('/');
  await expect(page.locator('.leaflet-overlay-pane canvas')).toBeVisible();
  await ouvrirPanneau(page, 'selection');
  const ouvrir = page.getByRole('button', { name: 'Préparer une image de la carte…' });
  await ouvrir.click();
  const dialogue = page.getByRole('dialog', { name: 'Exporter une image de la carte' });
  await expect(dialogue).toBeVisible();
  await expect(dialogue.getByRole('img', { name: 'Aperçu de l’image exportée' })).toHaveAttribute('src', /^data:image\/png/);
  await expect(dialogue.getByRole('textbox', { name: 'Titre de l’image' })).toHaveValue(/Haies du bocage/);
  const taille = async (): Promise<[number, number]> => {
    const [d] = await Promise.all([page.waitForEvent('download'), dialogue.getByRole('button', { name: 'Télécharger (PNG)' }).click()]);
    const f = readFileSync((await d.path())!);
    return [f.readUInt32BE(16), f.readUInt32BE(20)];
  };
  expect(await taille()).toEqual([1600, 1000]);
  await dialogue.getByLabel('A4 paysage (150 dpi)').check();
  expect(await taille()).toEqual([1754, 1240]);
  await page.keyboard.press('Escape');
  await expect(dialogue).toBeHidden();
  await expect(ouvrir).toBeFocused();
  expect(distantes).toEqual([]);
});
