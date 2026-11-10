import {test,expect} from '@playwright/test';
test('contexte routes/eau : repères facultatifs, sélection conservée et sources lisibles',async({page,isMobile},info)=>{
 let lectures=0;page.on('request',r=>{if(r.url().endsWith('/contexte.json'))lectures++;});
 const erreurs:string[]=[];page.on('pageerror',e=>erreurs.push(e.message));
 await page.goto('/');await page.locator('.zone-haies button.lien-objet').first().click();
 const titre=await page.locator('.fiche-titre').innerText();
 await page.getByText('Couches de contexte',{exact:true}).click();
 const pan=page.locator('.contexte-couches');
 const routes=pan.getByRole('checkbox',{name:'Routes — contexte IGN'}),eau=pan.getByRole('checkbox',{name:'Hydrographie — contexte IGN'});
 await expect(routes).not.toBeChecked();await expect(eau).not.toBeChecked();
 expect(lectures).toBe(0);
 await routes.check();await expect(pan).toContainText('Extrait 2026-11-07');await eau.check();await expect(pan.getByRole('status').last()).toContainText('Extrait');expect(lectures).toBe(1);
 await expect(pan).toContainText('observation non datée');await expect(pan).toContainText('Aucun croisement de faisabilité');
 await expect(page.locator('.fiche-titre')).toHaveText(titre);
 if(isMobile)await page.getByRole('button',{name:'Carte',exact:true}).click();
 await expect(page.locator('.leaflet-container')).toBeVisible();
 const avec=await page.locator('.leaflet-container').screenshot();
 await page.screenshot({path:info.outputPath('contexte-routes-eau.png')});
 if(isMobile)await page.getByRole('button',{name:'Liste',exact:true}).click();
 await routes.uncheck();await eau.uncheck();await expect(page.locator('.fiche-titre')).toHaveText(titre);
 if(isMobile)await page.getByRole('button',{name:'Carte',exact:true}).click();
 const sans=await page.locator('.leaflet-container').screenshot();expect(avec.equals(sans)).toBe(false);
 if(isMobile)await page.getByRole('button',{name:'Liste',exact:true}).click();
 await page.getByRole('button',{name:'Données et sources'}).click();
 await expect(page.locator('#source-IGN_routes')).toContainText('Licence Ouverte 2.0');
 expect(erreurs).toEqual([]);
});


test('contexte corrompu : refus à l’activation, carte et sélection conservées',async({page})=>{
 await page.route('**/contexte.json',r=>r.fulfill({json:{schema_version:'inconnue'}}));
 await page.goto('/');await page.locator('.zone-haies button.lien-objet').first().click();const titre=await page.locator('.fiche-titre').innerText();
 await page.getByText('Couches de contexte',{exact:true}).click();const pan=page.locator('.contexte-couches');await pan.getByRole('checkbox',{name:'Routes — contexte IGN'}).check();await expect(pan).toContainText('fichier refusé');await expect(page.locator('.fiche-titre')).toHaveText(titre);
});
