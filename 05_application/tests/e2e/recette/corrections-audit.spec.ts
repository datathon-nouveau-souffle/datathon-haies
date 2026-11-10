import {test,expect} from '@playwright/test';
import { ouvrirPanneau, ouvrirSection } from '../../aide-navigateur';

test('audit A2 : candidats mal formés refusés sans erreur carte',async({page})=>{
 const erreurs:string[]=[];page.on('pageerror',e=>erreurs.push(e.message));
 await page.route('**/data/candidats.json',async route=>{const reponse=await route.fetch();const v=await reponse.json();v.candidats[0].geometry={type:'LineString',coordinates:[0.23,48.74]};await route.fulfill({response:reponse,json:v});});
 await page.goto('/');await ouvrirSection(page,'restaurer','Liaisons candidates à restaurer',{exact:true});
 await expect(page.locator('details.candidats')).toContainText('fichier refusé');
 await expect(page.getByRole('checkbox',{name:/Mettre en évidence les liaisons candidates/})).toHaveCount(0);
 await expect(page.locator('.leaflet-container')).toHaveCount(1);
 expect(erreurs).toEqual([]);
});

test('historique : provenance du cliché sans phrase contradictoire de 2016',async({page})=>{
 await page.goto('/');await ouvrirSection(page,'historique','Explorer les années',{exact:true});
 await ouvrirPanneau(page,'historique');await page.getByRole('combobox',{name:'Millésime historique'}).selectOption('1947');
 await ouvrirPanneau(page,'sources');
 await expect(page.locator('#source-H11')).toContainText('haies et bois 1947');
 await expect(page.locator('#source-H11')).not.toContainText('ne sont pas dans ce paquet');
 await expect(page.locator('#source-pilote_fr2502014')).toContainText('découper ce cliché');
});
