import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { servirFixtures, ouvrirPanneau } from '../../aide-navigateur';

test('export : sélection masquée, JSON exact, fiche locale, impression et retour clavier', async ({page,browser,isMobile},info)=>{
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/priorites/');
  await page.getByRole('button',{name:'Ajouter fixture_haies:0',exact:true}).click();
  await ouvrirPanneau(page,'explorer');await page.getByRole('searchbox',{name:'Filtrer les identifiants de haie'}).fill('introuvable');
  await ouvrirPanneau(page,'selection');await page.getByText('Exporter / imprimer',{exact:true}).click();
  const pan=page.locator('details.exports');
  await expect(pan.locator('.compte-export')).toContainText('1 objet(s)');
  const [download]=await Promise.all([page.waitForEvent('download'),pan.getByRole('button',{name:'Télécharger le JSON'}).click()]);
  const json=JSON.parse(await readFile((await download.path())!,'utf8'));
  expect(json.objets.map((o:{id:string})=>o.id)).toEqual(['fixture_haies:0']);
  expect(json.objets[0].priorite.paires_perdues).toBe(1);
  expect(json.metadata.fictif).toBe(true);
  await pan.getByRole('button',{name:'Préparer l’impression'}).click();
  const dialog=page.getByRole('dialog',{name:'Fiche imprimable'});
  await expect(dialog).toBeVisible();
  const frame=page.frameLocator('iframe[title="Fiche imprimable de la portée exportée"]');
  await expect(frame.getByRole('heading',{name:'Haies du bocage — Ma sélection'})).toBeVisible();
  await expect(frame.locator('svg path')).toHaveCount(1);
  await expect(frame.locator('body')).toContainText('Données fictives');
  await page.screenshot({path:info.outputPath('fiche-apercu.png')});
  if(!isMobile){ const copie=await browser.newPage(); await copie.setContent(await frame.locator('html').evaluate(e=>e.outerHTML)); await copie.pdf({path:info.outputPath('fiche-unique.pdf'),format:'A4',preferCSSPageSize:true}); await copie.close(); }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(pan.getByRole('button',{name:'Préparer l’impression'})).toBeFocused();
  await pan.getByRole('combobox',{name:'Portée de l’export'}).selectOption('filtered');
  await expect(pan.locator('.compte-export')).toContainText('0 objet(s)');
});

test('fiche HTML autonome : longue liste et PDF paginé sans ressource distante', async ({page,browser,isMobile},info)=>{
  await servirFixtures(page);
  await page.goto('/?paquet=essai/valid/sensibilite/');
  await ouvrirPanneau(page,'selection');await page.getByText('Exporter / imprimer',{exact:true}).click();
  const pan=page.locator('details.exports');
  await pan.getByRole('combobox',{name:'Portée de l’export'}).selectOption('filtered');
  const [download]=await Promise.all([page.waitForEvent('download'),pan.getByRole('button',{name:'Télécharger la fiche HTML'}).click()]);
  const html=await readFile((await download.path())!,'utf8');
  expect(html).toContain('fixture_sens:59');
  const fiche=await browser.newPage();
  const reseau:string[]=[];
  await fiche.route('**/*',async route=>{reseau.push(route.request().url());await route.abort();});
  await fiche.setContent(html);
  await expect(fiche.getByRole('table').first().locator('tbody tr')).toHaveCount(60);
  await fiche.emulateMedia({media:'print'});
  if(!isMobile) await fiche.pdf({path:info.outputPath('fiche-longue.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true});
  expect(reseau).toEqual([]);
  await fiche.screenshot({path:info.outputPath('fiche-longue.png')});
  await fiche.close();
});
