import { test, expect } from '@playwright/test';
import { servirFixtures, ouvrirPanneau, voirCarte } from '../../aide-navigateur';
test('contexte et réseau complet : sélection conservée, bois distincts, annulation',async({page},info)=>{
 await servirFixtures(page);await page.goto('/?paquet=essai/valid/complet/');
 await ouvrirPanneau(page,'explorer');await page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact', exact:true }).fill('fixture_haies:4');await ouvrirPanneau(page,'explorer');await page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact', exact:true }).press('Enter');
 await expect(page.locator('.fiche-titre')).toContainText('fixture_haies:4');
 await ouvrirPanneau(page,'couches');await page.getByText('Couches de contexte',{exact:true}).click();
 const bois=page.getByRole('checkbox',{name:/Boisements — état/});
 await bois.uncheck();await bois.check();
 const communes=page.getByRole('checkbox',{name:/Limites communales/});
 await communes.check();await communes.uncheck();
 await expect(page.locator('.fiche-titre')).toContainText('fixture_haies:4');
 await voirCarte(page); // panneau Couches fermé : la fiche (plein écran sur mobile) redevient accessible
 await page.getByRole('button',{name:'Voir le réseau associé'}).click();
 const reseau=page.getByRole('region',{name:'Réseau associé'});
 await expect(reseau).toContainText('1 haies');
 await expect(reseau).toContainText('aucune preuve');
 await page.screenshot({path:info.outputPath('reseau.png')});
 await page.getByRole('button',{name:'Quitter le réseau associé'}).click();
 await expect(reseau).toHaveCount(0);
});
test('réseau réel : bois reliés, paramètres, limites communales',async({page},info)=>{
 await page.goto('/');
 const q=page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact', exact:true });
 await q.fill('drealnorm_haies_n2000_fr2502014_2016_l_061:1');await q.press('Enter');
 await expect(page.locator('.fiche-titre')).toContainText('061:1');
 await ouvrirPanneau(page,'couches');await page.getByText('Couches de contexte',{exact:true}).click();
 await page.getByRole('checkbox',{name:/Limites communales/}).check();
 await voirCarte(page); // panneau Couches fermé : la fiche (plein écran sur mobile) redevient accessible
 await page.getByRole('button',{name:'Voir le réseau associé'}).click();
 const r=page.getByRole('region',{name:'Réseau associé'});
 await expect(r).toContainText('boisements distincts');
 await r.getByText('Paramètres du réseau livré',{exact:true}).click();
 await expect(r).toContainText('diagnostic de contacts exacts');
 await page.screenshot({path:info.outputPath('reseau-reel.png')});
});
