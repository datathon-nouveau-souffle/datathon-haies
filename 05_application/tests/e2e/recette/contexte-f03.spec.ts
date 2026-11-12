import {test,expect} from '@playwright/test';
import {ouvrirPanneau, voirCarte} from '../../aide-navigateur';

test('la légende contrôle les limites communales, les routes et l’hydrographie', async ({page}) => {
 const requetes: string[] = [];
 page.on('request', r => { if (r.url().endsWith('/contexte.json')) requetes.push(r.url()); });
 await page.goto('/');
 await expect(page.locator('nav [data-panneau="couches"]')).toHaveCount(0);
 const titreLegende = page.getByText('Légende des couches', {exact:true});
 await expect(titreLegende).toBeVisible();
 await voirCarte(page);
 await titreLegende.click();
 const legende = page.locator('.legende-retractable');
 const canvas = page.locator('.leaflet-overlay-pane canvas');
 const sans = await canvas.screenshot();

 for (const couche of ['Limites communales', 'Routes (contexte)', 'Hydrographie (contexte)']) {
  await legende.getByRole('button', {name:'Afficher '+couche, exact:true}).click();
  await expect(legende.getByRole('button', {name:'Masquer '+couche, exact:true})).toHaveAttribute('aria-pressed', 'true');
  await expect(legende.getByRole('status')).toBeHidden();
 }
 expect(requetes).toHaveLength(1);
 expect((await canvas.screenshot()).equals(sans)).toBe(false);
 for (const couche of ['Limites communales', 'Routes (contexte)', 'Hydrographie (contexte)']) {
  await legende.getByRole('button', {name:'Masquer '+couche, exact:true}).click();
  await expect(legende.getByRole('button', {name:'Afficher '+couche, exact:true})).toHaveAttribute('aria-pressed', 'false');
 }
 await ouvrirPanneau(page, 'sources');
 await expect(page.locator('#source-IGN_routes')).toContainText('Licence Ouverte 2.0');
});

test('un contexte refusé laisse la couche désactivée', async ({page}) => {
 await page.route('**/contexte.json', r => r.fulfill({json:{schema_version:'inconnue'}}));
 await page.goto('/');
 const titreLegende = page.getByText('Légende des couches', {exact:true});
 await expect(titreLegende).toBeVisible();
 await voirCarte(page);
 await titreLegende.click();
 const routes = page.getByRole('button', {name:'Afficher Routes (contexte)', exact:true});
 await routes.click();
 await expect(page.locator('.legende-retractable').getByRole('status')).toContainText('fichier refusé');
 await expect(routes).toHaveAttribute('aria-pressed','false');
});
