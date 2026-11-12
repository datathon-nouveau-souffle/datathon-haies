import { test, expect } from '@playwright/test';
import { voirCarte, ouvrirPanneau } from '../aide-navigateur';
import { createServer, type Server } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { construireManifeste, fichiersDistribution, workerPour } from '../../scripts/preparer-offline.mjs';

// Site isolé en mémoire : même moteur et mêmes données de production ; fixtures ajoutées
// uniquement à ce manifeste de test pour garder la vérification des anciens scénarios fictifs.
let serveur:Server, origine:string, fichiers:Map<string,Buffer>, mauvais=false;
let manifeste:ReturnType<typeof construireManifeste>;
const changer=(version:string):void=>{
  fichiers=fichiersDistribution();
  for(const nom of readdirSync('fixtures/valid/complet')) if(!nom.endsWith('.md')) fichiers.set('essai/valid/complet/'+nom,readFileSync(resolve('fixtures/valid/complet',nom)));
  fichiers.set('version-test.txt',Buffer.from(version));
  const meta=JSON.parse(fichiers.get('data/metadata.json')!.toString());
  meta.source+=' / '+version;
  fichiers.set('data/metadata.json',Buffer.from(JSON.stringify(meta)));
  manifeste=construireManifeste(fichiers);
};
test.describe.configure({mode:'serial'});
test.beforeAll(async()=>{
  changer('v1');
  serveur=createServer((req,res)=>{
    const chemin=decodeURIComponent(new URL(req.url!,'http://localhost').pathname).replace(/^\//,'')||'index.html';
    const body=chemin==='haies-sw.js'?Buffer.from(workerPour(manifeste)):chemin==='offline-manifest.json'?Buffer.from(JSON.stringify(manifeste)):fichiers.get(chemin);
    if(!body){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Cache-Control':'no-store','Content-Type':chemin.endsWith('.js')?'text/javascript':chemin.endsWith('.css')?'text/css':chemin.endsWith('.html')?'text/html':'application/json'});
    res.end(mauvais&&chemin==='data/metadata.json'?'incomplet':body);
  });
  await new Promise<void>(r=>serveur.listen(0,'127.0.0.1',r));
  const adresse=serveur.address();
  if(!adresse||typeof adresse==='string')throw new Error('serveur absent');
  origine=`http://127.0.0.1:${adresse.port}`;
});
test.afterAll(async()=>{await new Promise<void>(r=>serveur.close(()=>r()));});
test.beforeEach(()=>{mauvais=false;changer('v1');});

const preparer=async(page:import('@playwright/test').Page):Promise<void>=>{
  const d=page.locator('details.hors-ligne');
  await ouvrirPanneau(page,'offline');if((await d.getAttribute('open'))===null)await page.getByText('Consulter hors connexion',{exact:true}).click();
  await d.getByRole('button',{name:'Préparer ou mettre à jour la copie'}).click();
  await expect(page.locator('.etat-offline')).toContainText('Copie prête hors connexion',{timeout:30_000});
};

test('pilote réellement hors ligne : préparation, rechargement, fiche, source et export',async({page,context},info)=>{
  test.setTimeout(60_000);
  await page.goto(origine);
  const debut=Date.now();
  await preparer(page);
  const preparation=Date.now()-debut;
  await context.setOffline(true);
  const recharge=Date.now();
  await page.reload();
  await expect(page.locator('.etat-offline')).toContainText('Copie prête hors connexion');
  await expect(page.locator('.etat-offline')).toContainText('coupé');
  await page.locator('.zone-haies button.lien-objet').first().click();
  await expect(page.locator('.fiche-titre')).toBeVisible();
  await page.getByRole('button',{name:'Fermer la fiche'}).click();
  await ouvrirPanneau(page,'sources');
  await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Sources des couches'})).toBeVisible();
  await ouvrirPanneau(page,'explorer');
  await ouvrirPanneau(page,'selection');await page.getByText('Exporter / imprimer',{exact:true}).click();
  const pan=page.locator('details.exports');
  await pan.getByRole('combobox',{name:'Portée de l’export'}).selectOption('filtered');
  const [d]=await Promise.all([page.waitForEvent('download'),pan.getByRole('button',{name:'Télécharger le CSV'}).click()]);
  expect((await d.path())).toBeTruthy();
  // Les résultats réels C1 font aussi partie de la copie intégrale vérifiée.
  await ouvrirPanneau(page,'cles');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Le classement est-il fiable ?',{exact:true}).click();
  await expect(page.locator('.etat-sensibilite')).toContainText('Classement sensible');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios : ajouter une haie ancienne',{exact:true}).click();
  const choix = page.getByRole('combobox',{name:'Choisir un scénario de restauration'});
  await expect(choix.locator('option')).toHaveCount(14);
  await choix.selectOption((await choix.locator('option').nth(1).getAttribute('value'))!);
  await page.getByRole('button',{name:'Avec la liaison',exact:true}).click();
  await expect(page.locator('.etat-scenario')).toContainText('1 liaison historique ajoutée');
  await ouvrirPanneau(page,'offline');if(!(await page.locator('details.hors-ligne').evaluate(e=>(e as HTMLDetailsElement).open)))await page.getByText('Consulter hors connexion',{exact:true}).click();
  await page.screenshot({path:info.outputPath('copie-hors-ligne.png')});
  await info.attach('mesures.json',{body:JSON.stringify({octets:manifeste.octets,fichiers:manifeste.fichiers.length,preparation_ms:preparation,recharge_et_parcours_ms:Date.now()-recharge}),contentType:'application/json'});
});

test('recette 18 — après la préparation et le rechargement voulu, panneau rouvert et focus rendu',async({page})=>{
  test.setTimeout(60_000);
  await page.goto(origine);
  await preparer(page);
  const d=page.locator('details.hors-ligne');
  await expect(d).toHaveJSProperty('open',true);
  await expect(page.locator('.etat-offline')).toBeVisible();
  await expect(d.locator('summary')).toBeFocused();
  await page.reload();
  await expect(d).toHaveJSProperty('open',false); // marque consommée : simple rechargement sans réouverture
});

test('recette 18 — réseau coupé : pilote réel, scénario C1 basculé, export JSON exact et remise à zéro',async({page,context})=>{
  test.setTimeout(60_000);
  const TETE='drealnorm_haies_n2000_fr2502014_2016_l_061:6271', S='restauration:c1:1947:H11_haies_1947:11982';
  await page.goto(origine);
  await preparer(page);
  await context.setOffline(true);
  const echecs:string[]=[]; page.on('requestfailed',r=>echecs.push(r.url()));
  await page.reload();
  await expect(page.locator('.etat-offline')).toContainText('coupé');
  await expect(page.locator('.banniere-fictive')).toHaveCount(0);
  await voirCarte(page);
  await page.getByText('Couches affichées',{exact:true}).click();
  await page.getByRole('button',{name:'Afficher Routes',exact:true}).click();
  await page.getByRole('button',{name:'Afficher Hydrographie (contexte)',exact:true}).click();
  const q=page.getByRole('combobox',{name:'Rechercher une commune'});
  await ouvrirPanneau(page,'explorer');await q.fill(TETE); await q.press('Enter');
  await expect(page.locator('.fiche-titre')).toContainText(TETE);
  await expect(page.locator('.zone-fiche')).toContainText('280 paires de bois sur 2 719');
  await page.getByRole('button',{name:'Ajouter à ma sélection'}).click();
  await page.getByRole('button',{name:'Fermer la fiche'}).click();
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios : ajouter une haie ancienne',{exact:true}).click();
  const pan=page.locator('details.scenarios');
  await pan.getByRole('combobox',{name:'Choisir un scénario de restauration'}).selectOption(S);
  await pan.getByRole('button',{name:'Avec la liaison',exact:true}).click();
  await expect(pan.locator('.etat-scenario')).toContainText('1 liaison historique ajoutée');
  await pan.getByRole('button',{name:'Ajouter le scénario à ma sélection',exact:true}).click();
  await ouvrirPanneau(page,'selection');await page.getByText('Exporter / imprimer',{exact:true}).click();
  const [d]=await Promise.all([page.waitForEvent('download'),page.locator('details.exports').getByRole('button',{name:'Télécharger le JSON'}).click()]);
  const json=JSON.parse(await readFile((await d.path())!,'utf8'));
  expect(json.objets.map((o:{id:string})=>o.id)).toEqual([TETE]);
  expect(json.objets[0].priorite.paires_perdues).toBe(280);
  expect(json.scenarios.map((x:{id:string})=>x.id)).toEqual([S]);
  expect([json.scenarios[0].indicateur_avant,json.scenarios[0].indicateur_apres]).toEqual([2719,2739]);
  expect(json.metadata.fictif).toBe(false);
  await ouvrirPanneau(page,'restaurer');await pan.getByRole('button',{name:'Référence',exact:true}).click();
  await expect(pan.locator('.etat-scenario')).toContainText('la liaison n’est pas dessinée');
  await pan.getByRole('button',{name:'Remettre à zéro'}).click();
  await expect(pan.getByRole('combobox',{name:'Choisir un scénario de restauration'})).toHaveValue('');
  await page.reload();
  await expect(page.locator('nav.rail button[data-panneau="selection"]')).toContainText('2');
  expect(echecs).toEqual([]);
});

test('scénario fictif hors ligne : bascule, remise à zéro et fiche HTML exportée',async({page,context})=>{
  test.setTimeout(60_000);
  await page.goto(origine);
  await preparer(page);
  await context.setOffline(true);
  await page.goto(origine+'/?paquet=essai/valid/complet/');
  await expect(page.locator('.banniere-fictive')).toBeVisible();
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios : ajouter une haie ancienne',{exact:true}).click();
  await page.getByRole('combobox',{name:'Choisir un scénario de restauration'}).selectOption('fixture_restauration_0');
  await page.getByRole('button',{name:'Avec la liaison',exact:true}).click();
  await expect(page.locator('.etat-scenario')).toContainText('pas un état observé');
  await page.getByRole('button',{name:'Ajouter le scénario à ma sélection'}).click();
  await ouvrirPanneau(page,'selection');await page.getByText('Exporter / imprimer',{exact:true}).click();
  const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Télécharger la fiche HTML'}).click()]);
  expect((await d.path())).toBeTruthy();
  await ouvrirPanneau(page,'restaurer');await page.getByRole('button',{name:'Remettre à zéro'}).click();
  await expect(page.getByRole('combobox',{name:'Choisir un scénario de restauration'})).toHaveValue('');
});

test('mise à jour cohérente : nouveau cache seul ; candidat corrompu refusé et ancienne copie conservée',async({page,context})=>{
  test.setTimeout(90_000);
  await page.goto(origine);await preparer(page);
  const ancien=await page.evaluate(()=>caches.keys());
  changer('v2');
  await preparer(page);
  await expect(page.locator('.contexte')).toContainText('v2');
  const nouveaux=await page.evaluate(()=>caches.keys());
  expect(nouveaux).toHaveLength(1);
  expect(nouveaux).not.toEqual(ancien);
  changer('v3');mauvais=true;
  const d=page.locator('details.hors-ligne');
  await ouvrirPanneau(page,'offline');if(!(await d.evaluate(e=>(e as HTMLDetailsElement).open)))await page.getByText('Consulter hors connexion',{exact:true}).click();
  await d.getByRole('button',{name:'Préparer ou mettre à jour la copie'}).click();
  await expect(d.locator('.etat-offline')).toContainText('Préparation impossible',{timeout:30_000});
  expect(await page.evaluate(()=>caches.keys())).toEqual(nouveaux);
  await context.setOffline(true);await page.reload();
  await expect(page.locator('.contexte')).toContainText('v2');
  await expect(page.locator('.etat-offline')).toContainText('Copie prête hors connexion');
});

test('stockage refusé : message explicite, carte conservée et préparation réessayable',async({page})=>{
  await page.addInitScript(()=>{CacheStorage.prototype.keys=()=>Promise.reject(new Error('Stockage refusé'));});
  await page.goto(origine);
  await ouvrirPanneau(page,'offline');await page.getByText('Consulter hors connexion',{exact:true}).click();
  const d=page.locator('details.hors-ligne');
  await d.getByRole('button',{name:'Préparer ou mettre à jour la copie'}).click();
  await expect(d).toContainText('Stockage hors ligne indisponible');
  await expect(d.getByRole('button',{name:'Préparer ou mettre à jour la copie'})).toBeEnabled();
  await expect(page.locator('.leaflet-container')).toHaveCount(1);
});

test('effacement confirmé : annulation possible et sélection personnelle conservée',async({page})=>{
  test.setTimeout(60_000);
  await page.goto(origine);await preparer(page);
  await ouvrirPanneau(page,'explorer');await page.locator('.zone-haies button').filter({hasText:'Ajouter'}).first().click();
  const stockage=await page.evaluate(()=>JSON.stringify(localStorage));
  const pan=page.locator('details.hors-ligne');
  await ouvrirPanneau(page,'offline');if(!(await pan.evaluate(e=>(e as HTMLDetailsElement).open)))await page.getByText('Consulter hors connexion',{exact:true}).click();
  await pan.getByRole('button',{name:'Effacer la copie hors ligne'}).click();
  await pan.getByRole('button',{name:'Annuler l’effacement'}).click();
  expect((await page.evaluate(()=>caches.keys())).length).toBeGreaterThan(0);
  await pan.getByRole('button',{name:'Effacer la copie hors ligne'}).click();
  await pan.getByRole('button',{name:'Confirmer l’effacement hors ligne'}).click();
  await expect(pan.locator('.etat-offline')).toContainText('Copie hors ligne effacée');
  expect(await page.evaluate(()=>caches.keys())).toEqual([]);
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).toBe(stockage);
});
