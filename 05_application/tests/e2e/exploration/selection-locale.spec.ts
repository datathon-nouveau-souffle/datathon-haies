import {test,expect} from '@playwright/test';
import {servirFixtures, ouvrirPanneau } from '../../aide-navigateur';
test('favoris conservés après filtre et rechargement, suppression confirmée',async({page,isMobile},info)=>{
 await servirFixtures(page);await page.goto('/?paquet=essai/valid/complet/');
 await page.getByRole('button',{name:'Ajouter fixture_haies:2',exact:true}).click();
 await ouvrirPanneau(page,'selection');await page.getByText('Ma sélection (1)',{exact:true}).click();
 await expect(page.getByText('objet : fixture_haies:2',{exact:false})).toBeVisible();
 await ouvrirPanneau(page,'explorer');await page.getByRole('searchbox',{name:'Chercher un numéro de haie'}).fill('inconnu');
 await expect(page.getByText('Aucun tronçon ne correspond',{exact:true})).toBeVisible();
 await expect(page.locator('nav.rail button[data-panneau="selection"]')).toContainText('1');
 await page.reload();await ouvrirPanneau(page,'selection');await page.getByText('Ma sélection (1)',{exact:true}).click();
 await expect(page.getByText('Sélection restaurée pour ce jeu et cette version.')).toBeVisible();
 if(!isMobile)await expect(page.locator('.leaflet-container canvas').first()).toBeVisible();
 await expect(page.locator('.leaflet-zoom-anim')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('selection-locale.png')});
 await page.getByRole('button',{name:'Vider ma sélection',exact:true}).click();
 await page.getByRole('button',{name:'Annuler la suppression',exact:true}).click();
 await expect(page.locator('nav.rail button[data-panneau="selection"]')).toContainText('1');
 await page.getByRole('button',{name:'Vider ma sélection',exact:true}).click();
 await page.getByRole('button',{name:'Confirmer la suppression',exact:true}).click();
 await expect(page.locator('nav.rail button[data-panneau="selection"]')).toContainText('0');
});
test('stockage refusé : sélection temporaire expliquée',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get:()=>{throw Error('stockage refusé');}}));
 await servirFixtures(page);await page.goto('/?paquet=essai/valid/complet/');
 await page.getByRole('button',{name:'Ajouter fixture_haies:2',exact:true}).click();
 await ouvrirPanneau(page,'selection');await page.getByText('Ma sélection (1)',{exact:true}).click();
 await expect(page.getByText(/Stockage indisponible ou plein/)).toBeVisible();
});
test('plage de longueur et remise à zéro donnent des résultats cohérents',async({page})=>{
 await servirFixtures(page);await page.goto('/?paquet=essai/valid/complet/');
 await page.getByText('Filtrer la liste',{exact:true}).click();
 await page.getByRole('spinbutton',{name:'Longueur minimum (m)',exact:true}).fill('999999');
 await page.getByRole('spinbutton',{name:'Longueur minimum (m)',exact:true}).press('Tab');
 await expect(page.getByText('Aucun tronçon ne correspond',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Effacer les filtres',exact:true}).click();
 await expect(page.getByRole('table',{name:/Tronçons/}).locator('tbody tr')).toHaveCount(8);
});
