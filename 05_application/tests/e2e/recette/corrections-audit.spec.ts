import {test,expect} from '@playwright/test';

test('audit A2 : candidats mal formés refusés sans erreur carte',async({page})=>{
 const erreurs:string[]=[];page.on('pageerror',e=>erreurs.push(e.message));
 await page.route('**/data/candidats.json',async route=>{const reponse=await route.fetch();const v=await reponse.json();v.candidats[0].geometry={type:'LineString',coordinates:[0.23,48.74]};await route.fulfill({response:reponse,json:v});});
 await page.goto('/');await page.getByText('Liaisons candidates à restaurer',{exact:true}).click();
 await expect(page.locator('details.candidats')).toContainText('fichier refusé');
 await expect(page.getByRole('checkbox',{name:/Mettre en évidence les liaisons candidates/})).toHaveCount(0);
 await expect(page.locator('.leaflet-container')).toHaveCount(1);
 expect(erreurs).toEqual([]);
});

test('contexte routes/eau : repères facultatifs, sélection conservée et sources lisibles',async({page,isMobile},info)=>{
 const erreurs:string[]=[];page.on('pageerror',e=>erreurs.push(e.message));
 await page.goto('/');await page.locator('.zone-haies button.lien-objet').first().click();
 const titre=await page.locator('.fiche-titre').innerText();
 await page.getByText('Couches de contexte',{exact:true}).click();
 const pan=page.locator('.contexte-couches');
 const routes=pan.getByRole('checkbox',{name:'Routes — contexte IGN'}),eau=pan.getByRole('checkbox',{name:'Hydrographie — contexte IGN'});
 await expect(routes).not.toBeChecked();await expect(eau).not.toBeChecked();
 await routes.check();await eau.check();
 await expect(pan).toContainText('observation non datée');await expect(pan).toContainText('Aucun croisement de faisabilité');
 await expect(page.locator('.fiche-titre')).toHaveText(titre);
 if(isMobile)await page.getByRole('button',{name:'Carte',exact:true}).click();
 await expect(page.locator('.leaflet-container')).toBeVisible();
 await page.screenshot({path:info.outputPath('contexte-routes-eau.png')});
 if(isMobile)await page.getByRole('button',{name:'Liste',exact:true}).click();
 await routes.uncheck();await eau.uncheck();await expect(page.locator('.fiche-titre')).toHaveText(titre);
 await page.getByRole('button',{name:'Données et sources'}).click();
 await expect(page.locator('#source-IGN_routes')).toContainText('Licence Ouverte 2.0');
 expect(erreurs).toEqual([]);
});

test('historique : provenance du cliché sans phrase contradictoire de 2016',async({page})=>{
 await page.goto('/');await page.getByText('Explorer les années',{exact:true}).click();
 await page.getByRole('combobox',{name:'Millésime historique'}).selectOption('1947');
 await page.getByRole('button',{name:'Données et sources'}).click();
 await expect(page.locator('#source-H11')).toContainText('haies et bois 1947');
 await expect(page.locator('#source-H11')).not.toContainText('ne sont pas dans ce paquet');
 await expect(page.locator('#source-pilote_fr2502014')).toContainText('découper ce cliché');
});
