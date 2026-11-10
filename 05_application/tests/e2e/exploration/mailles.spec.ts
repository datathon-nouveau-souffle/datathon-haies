import {test,expect} from '@playwright/test';
import { ouvrirPanneau, voirCarte, revenirAuPanneau } from '../../aide-navigateur';
test('grille descriptive : valeurs, bord, période et retrait sans perdre la fiche',async({page,isMobile},info)=>{
 await page.goto('/');
 await ouvrirPanneau(page,'historique');await page.getByText('Différences cartographiques par maille',{exact:true}).click();
 const choix=page.getByRole('combobox',{name:'Consulter une maille',exact:true});
 await choix.selectOption({index:1});
 const details=page.locator('details').filter({has:page.getByText('Différences cartographiques par maille',{exact:true})});
 await expect(details).toContainText('Couverture partielle');
 await expect(details).toContainText('1947 :');await expect(details).toContainText('2016 :');
 await page.getByRole('checkbox',{name:'Afficher les différences par maille'}).check();
 if(isMobile)await voirCarte(page);
 await page.screenshot({path:info.outputPath('mailles.png')});
 if (isMobile) await revenirAuPanneau(page);
 await page.getByRole('combobox',{name:'Comparaison par maille',exact:true}).selectOption('2010');
 await expect(details).toContainText('2010 :');
 await page.getByRole('checkbox',{name:'Afficher les différences par maille'}).uncheck();
 await expect(page.locator('.contexte')).toHaveText('H11 DREAL, état 2016');
});
