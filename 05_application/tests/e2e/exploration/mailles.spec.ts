import {test,expect} from '@playwright/test';
import { ouvrirPanneau, voirCarte, revenirAuPanneau } from '../../aide-navigateur';
test('grille descriptive : valeurs, bord, période et retrait sans perdre la fiche',async({page,isMobile},info)=>{
 await page.goto('/');
 const legendeIndice = page.locator('.carte-leaflet details').filter({has:page.getByText('Note de la haie',{exact:true})});
 await legendeIndice.locator('summary').click();
 for (const [classe, couleur] of [['Faible','rgb(228, 107, 22)'], ['Modéré','rgb(217, 174, 0)'], ['Intermédiaire','rgb(145, 183, 70)']]) {
  await expect(legendeIndice.locator('label').filter({hasText:new RegExp('^\\s*●\\s*'+classe+' ')}).locator('span')).toHaveCSS('color', couleur!);
 }
 await legendeIndice.locator('summary').click();
 await ouvrirPanneau(page,'historique');await page.getByText('Différences par carré de 1 km',{exact:true}).click();
 const choix=page.getByRole('combobox',{name:'Consulter une maille',exact:true});
 await choix.selectOption({index:1});
 const details=page.locator('details').filter({has:page.getByText('Différences par carré de 1 km',{exact:true})});
 await expect(details).toContainText('Couverture partielle');
 await expect(details).toContainText('1947 :');await expect(details).toContainText('2016 :');
 await page.getByRole('checkbox',{name:'Afficher les différences par maille'}).check();
 const canvas = page.locator('.leaflet-overlay-pane canvas');
 await expect(page.locator('.legende-mailles').filter({hasText:'Longueur de haies dessinée'})).toContainText('1947 → 2016');
 if (isMobile) await voirCarte(page);
 const grilleAvecSelection = await canvas.screenshot();
 await page.screenshot({path:info.outputPath('mailles.png')});
 if (isMobile) await revenirAuPanneau(page);
 await page.getByRole('combobox',{name:'Comparaison par maille',exact:true}).selectOption('2010');
 await expect(details).toContainText('2010 :');
 await expect(choix).not.toHaveValue('');
 await page.getByRole('combobox',{name:'Comparaison par maille',exact:true}).selectOption('1947');
 await choix.selectOption('');
 await expect(details.getByRole('heading')).toHaveCount(0);
 if (isMobile) await voirCarte(page);
 expect((await canvas.screenshot()).equals(grilleAvecSelection)).toBe(false);
 if (isMobile) {
  await revenirAuPanneau(page);
 } else {
  // Cette position se trouve dans une maille centrale du pilote au cadrage initial.
  const carte = page.locator('.carte-leaflet');
  const position = {x: 373, y: 290};
  await carte.click({position});
  await expect(choix).not.toHaveValue('');
  await carte.click({position});
  await expect(choix).toHaveValue('');
  await expect(details.getByRole('heading')).toHaveCount(0);
 }
 await choix.selectOption({index:1});
 await page.getByRole('checkbox',{name:'Afficher les différences par maille'}).uncheck();
 await expect(details).toContainText('Couverture partielle');
 await expect(page.locator('.contexte')).toHaveText('Carte des haies 2016 (DREAL Normandie) · zone d’étude : sud Pays d’Auge');
});
