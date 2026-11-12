import { test, expect, type Page } from '@playwright/test';
import { ouvrirPanneau, voirCarte } from '../../aide-navigateur';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
// Étape 18 — recette transversale sur le paquet réel distribué (pas de fixture) :
// mêmes IDs écran/JSON/CSV/impression, null ≠ 0, unités et dénominateurs, scénario réel isolé,
// remise à zéro, changement de millésime et parcours au clavier seul.

const H = 'drealnorm_haies_n2000_fr2502014_2016_l_061:';
const TETE = H + '6271';   // rang 1, 280 paires perdues
const S = 'restauration:c1:1947:H11_haies_1947:11982';
const lireJson = async (chemin: string) => JSON.parse(chemin.endsWith('.gz') ? gunzipSync(await readFile(chemin)).toString('utf8') : await readFile(chemin, 'utf8'));

/** CSV « ; », guillemets doublés, CRLF, BOM. */
function lireCsv(texte: string): string[][] {
  const t = texte.replace(/^﻿/, ''); const lignes: string[][] = []; let l: string[] = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (x === '"') q = false; else c += x; }
    else if (x === '"') q = true; else if (x === ';') { l.push(c); c = ''; }
    else if (x === '\r' && t[i + 1] === '\n') { l.push(c); lignes.push(l); l = []; c = ''; i++; } else c += x;
  }
  return lignes;
}
async function ouvrirParId(page: Page, id: string): Promise<void> {
  const q = page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact' });
  await ouvrirPanneau(page,'explorer');await q.fill(id); await q.press('Enter');
  await expect(page.locator('.fiche-titre')).toContainText(id);
}

test('recette réelle : sélection + scénario → JSON, CSV et impression identiques aux sources', async ({ page, isMobile }, info) => {
  const erreurs: string[] = []; page.on('pageerror', e => erreurs.push(String(e)));
  const troncons = await lireJson('data/troncons.geojson');
  const prio = await lireJson('data/priorites.json');
  const rest = await lireJson('data/c1-restaurations.json.gz');
  const zero = prio.valeurs.find((v: { paires_perdues: number }) => v.paires_perdues === 0).source_uid as string;
  const props = (id: string) => troncons.features.find((f: { properties: { id: string } }) => f.properties.id === id).properties;
  await page.goto('/');
  await expect(page.locator('.banniere-fictive')).toHaveCount(0);
  for (const id of [TETE, zero]) {
    await ouvrirParId(page, id);
    await expect(page.locator('.zone-fiche')).toContainText('non calculé'); // dpc null
    await page.getByRole('button', { name: 'Ajouter à ma sélection' }).click();
    await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  }
  await ouvrirParId(page, TETE);
  await expect(page.locator('.zone-fiche')).toContainText('sensible aux raccords'); // réserve issue de la sensibilité réelle
  await expect(page.locator('.zone-fiche')).not.toContainText('pas encore évaluée');
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await ouvrirParId(page, zero);
  await expect(page.locator('.zone-fiche')).toContainText('(0, calculé)'); // zéro calculé ≠ non calculé
  await page.getByRole('button', { name: 'Fermer la fiche' }).click();
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios de restauration', { exact: true }).click();
  const pan = page.locator('details.scenarios');
  await pan.getByRole('combobox', { name: 'Choisir un scénario de restauration' }).selectOption(S);
  await expect(pan).toContainText('2 719 paires de bois');
  await expect(pan).toContainText('2 739 paires de b');
  await pan.getByRole('button', { name: 'Ajouter le scénario à ma sélection', exact: true }).click();
  await expect(page.locator('.pied')).toContainText('Ma sélection : 3');

  await ouvrirPanneau(page,'selection');await page.getByText('Exporter / imprimer', { exact: true }).click();
  const ex = page.locator('details.exports');
  const tel = async (nom: string) => { const [d] = await Promise.all([page.waitForEvent('download'), ex.getByRole('button', { name: nom }).click()]); return readFile((await d.path())!, 'utf8'); };
  const json = JSON.parse(await tel('Télécharger le JSON'));
  expect(json.metadata.fictif).toBe(false);
  expect(json.metadata.indicateur ?? null).toBeNull();
  expect(json.objets.map((o: { id: string }) => o.id).sort()).toEqual([TETE, zero].sort());
  for (const o of json.objets) {
    expect(o.properties).toEqual(props(o.id));
    expect(o.properties.dpc).toBeNull();
    const v = prio.valeurs.find((x: { source_uid: string }) => x.source_uid === o.id);
    expect([o.priorite.paires_perdues, o.priorite.valeur, o.priorite.rang]).toEqual([v.paires_perdues, v.valeur, v.rang]);
  }
  expect(json.priorites_methode.reference_paires).toBe(2719);
  expect(json.scenarios).toHaveLength(1);
  const sc = json.scenarios[0], src = rest.scenarios.find((x: { id: string }) => x.id === S);
  expect(sc.id).toBe(S); expect(sc.indicateur_avant).toBe(rest.reference_paires); expect(sc.indicateur_apres).toBe(src.paires_apres);
  expect(sc.metric_id).toBe('paires_bois_reliees_v1'); expect(sc.unite).toBe(rest.unite);
  // Le tracé historique est exporté à part, jamais injecté dans le catalogue 2016.
  expect(json.geometries_scenarios.some((g: { properties: { id: string } }) => g.properties.id === src.candidat_id)).toBe(true);
  expect(troncons.features.some((f: { properties: { id: string } }) => f.properties.id === src.candidat_id)).toBe(false);
  expect(JSON.stringify(json)).not.toMatch(/gain_total|somme_gains/);
  expect(json.limites_export.join(' ')).toContain('jamais additionnés');

  const csv = lireCsv(await tel('Télécharger le CSV'));
  const entete = csv[0]!, lignes = csv.slice(1); const col = (n: string): number => entete.indexOf(n);
  const v_ = (l: string[], n: string): string => l[col(n)] ?? '';
  const tron = lignes.filter(l => v_(l, 'ligne_type') === 'troncon');
  expect(tron.map(l => JSON.parse(v_(l, 'id_json'))).sort()).toEqual([TETE, zero].sort());
  for (const l of tron) {
    const id = JSON.parse(v_(l, 'id_json'));
    expect(Number(v_(l, 'longueur_m'))).toBe(props(id).longueur_m);
    expect(v_(l, 'dpc')).toBe('non calculé');
    expect(Number(v_(l, 'paires_perdues'))).toBe(prio.valeurs.find((v: { source_uid: string }) => v.source_uid === id).paires_perdues);
  }
  const lsc = lignes.filter(l => v_(l, 'ligne_type') === 'scenario');
  expect(lsc).toHaveLength(1);
  expect(Number(v_(lsc[0]!, 'indicateur_avant'))).toBe(2719); expect(Number(v_(lsc[0]!, 'indicateur_apres'))).toBe(src.paires_apres);

  await ex.getByRole('button', { name: 'Préparer l’impression' }).click();
  const frame = page.frameLocator('iframe[title="Fiche imprimable de la portée exportée"]');
  for (const t of [TETE, zero, S]) await expect(frame.locator('body')).toContainText(t);
  await expect(frame.locator('body')).not.toContainText('Données fictives');
  await page.screenshot({ path: info.outputPath('recette-impression.png') });
  await page.keyboard.press('Escape');
  await expect(ex.getByRole('button', { name: 'Préparer l’impression' })).toBeFocused();

  // Retour à la référence puis remise à zéro : scénario retiré de l’écran, sélection personnelle intacte.
  await ouvrirPanneau(page,'restaurer');await pan.getByRole('button', { name: 'Référence', exact: true }).click();
  await expect(pan.locator('.etat-scenario')).toContainText('la liaison n’est pas dessinée');
  await pan.getByRole('button', { name: 'Remettre à zéro' }).click();
  await expect(pan.getByRole('combobox', { name: 'Choisir un scénario de restauration' })).toHaveValue('');
  await expect(page.locator('.pied')).toContainText('Ma sélection : 3');
  if (isMobile) await voirCarte(page);
  await expect(page.locator('.legende-restauration')).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

test('recette réelle : changement de millésime avec fiche, sélection et scénario actifs', async ({ page }) => {
  const erreurs: string[] = []; page.on('pageerror', e => erreurs.push(String(e)));
  await page.goto('/');
  await ouvrirParId(page, TETE);
  await page.getByRole('button', { name: 'Ajouter à ma sélection' }).click();
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Scénarios de restauration', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Choisir un scénario de restauration' }).selectOption(S);
  await ouvrirPanneau(page,'historique');await page.getByText('Explorer les années', { exact: true }).click();
  const an = page.getByRole('combobox', { name: 'Année de la carte', exact: true });
  await an.selectOption('1947');
  await expect(page.locator('.contexte')).toContainText('de 1947');
  await expect(page.locator('.fiche-titre')).toHaveCount(0);           // fiche 2016 refermée
  await expect(page.locator('.pied')).toContainText('20 553 haies'); // objets 1947, pas de score 2016
  await an.selectOption('reference');
  await expect(page.locator('.contexte')).toHaveText('Carte des haies 2016 (DREAL Normandie) · zone d’étude : sud Pays d’Auge');
  await expect(page.locator('.pied')).toContainText('15 520 haies');
  await expect(page.locator('.pied')).toContainText('Ma sélection : 1');   // sélection conservée
  await expect(page.locator('details.scenarios select')).toHaveValue(''); // scénario incompatible annulé
  await page.reload();
  await expect(page.locator('.pied')).toContainText('Ma sélection : 1');
  expect(erreurs).toEqual([]);
});

test('recette réelle au clavier seul : recherche, fiche, scénario, bascule et retour', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.locator('.zone-haies button.lien-objet').first()).toBeVisible();
  const atteindre = async (cible: import('@playwright/test').Locator, touche: 'Tab' | 'Shift+Tab' = 'Tab', max = 120) => {
    for (let k = 0; k < max; k++) { if (await cible.evaluate(e => e === document.activeElement).catch(() => false)) return; await page.keyboard.press(touche); }
    throw new Error('cible non atteinte au clavier');
  };
  await atteindre(page.getByRole('combobox', { name: 'Rechercher une commune ou un identifiant exact' }));
  await page.keyboard.type(TETE); await page.keyboard.press('Enter');
  await expect(page.locator('.fiche-titre')).toContainText(TETE);
  await atteindre(page.getByRole('button', { name: 'Fermer la fiche' }));
  await page.keyboard.press('Enter');
  await expect(page.locator('.fiche-titre')).toHaveCount(0);
  // Le rail précède le panneau dans l’ordre du document : retour arrière jusqu’à « Restaurer », puis le panneau.
  await atteindre(page.locator('nav.rail button[data-panneau="restaurer"]'), 'Shift+Tab');
  await page.keyboard.press('Enter');
  await atteindre(page.locator('details.scenarios > summary'));
  await page.keyboard.press('Enter');
  await atteindre(page.locator('details.scenarios select'));
  await page.keyboard.type('r'); // frappe : première option « restauration:… » (flèches : menu natif sur macOS)
  await expect(page.getByRole('combobox', { name: 'Choisir un scénario de restauration' })).not.toHaveValue('');
  await atteindre(page.getByRole('button', { name: 'Avec la liaison', exact: true }));
  await page.keyboard.press('Space');
  await expect(page.locator('.etat-scenario')).toContainText('1 liaison historique ajoutée');
  await expect(page.getByRole('button', { name: 'Avec la liaison', exact: true })).toBeFocused();
  if (!isMobile) await expect(page.locator('.legende-restauration')).toBeVisible();
  const focusVisible = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle !== 'none' || getComputedStyle(document.activeElement!).boxShadow !== 'none');
  expect(focusVisible).toBe(true);
});

test('recette réelle : bilans C1 affichés exactement (candidats D02, sensibilité D03)', async ({ page }) => {
  await page.goto('/');
  await ouvrirPanneau(page,'restaurer');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Liaisons candidates à restaurer', { exact: true }).click();
  const c = page.locator('details.candidats').first();
  await expect(c).toContainText(/6\s224\sliaisons à examiner \(5\s610\sliaisons depuis 1947, 614\sliaisons depuis 2010\)/u);
  await expect(c).toContainText(/165\scas indéterminés, 28\s525\stracés maintenus écartés/u);
  await expect(c).toContainText('les effectifs ne comptent pas des projets de travaux distincts');
  await ouvrirPanneau(page,'cles');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();await page.getByText('Sensibilité aux raccords', { exact: true }).click();
  const s = page.locator('details.sensibilite');
  await expect(s.locator('.etat-sensibilite')).toHaveText('Classement sensible aux raccords dans la plage testée.');
  for (const t of [/2\s719 paires reliées/u, /56 haies en tête/u, /6\s149 paires reliées/u, /76 haies en tête/u, /Jaccard 0,359(?!\d)/u, /Spearman -0,1382|Spearman −0,1382/u]) await expect(s).toContainText(t);
  await expect(page.locator('body')).not.toContainText('Classement robuste');
});

test('recette réelle : fichiers C1 refusés ou absents → messages par panneau, carte, liste et fiche intactes', async ({ page }) => {
  const erreurs: string[] = []; page.on('pageerror', e => erreurs.push(String(e)));
  await page.route('**/data/candidats.json', r => r.abort());
  await page.route('**/data/restaurations.json', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"tronque":' }));
  await page.route('**/data/sensibilite.json', r => r.abort());
  await page.goto('/');
  await expect(page.locator('.pied')).toContainText('15 520 haies');
  await expect(page.locator('.banniere-fictive')).toHaveCount(0);
  await ouvrirPanneau(page, 'restaurer');
  for (const t of ['Liaisons candidates à restaurer', 'Scénarios de restauration']) await page.getByText(t, { exact: true }).click();
  await expect(page.locator('details.candidats').first()).toContainText('candidats.json n’a pas pu être téléchargé');
  await expect(page.locator('details.scenarios')).toContainText('restaurations.json n’est pas un JSON lisible');
  await ouvrirPanneau(page, 'cles');await page.locator('.panneau-section:not([hidden])').getByRole('tab',{name:'Expert',exact:true}).click();
  await page.getByText('Sensibilité aux raccords', { exact: true }).click();
  await expect(page.locator('details.sensibilite')).toContainText('Sensibilité indisponible');
  await ouvrirParId(page, TETE);
  await expect(page.locator('.zone-fiche')).toContainText('280 paires de bois sur 2 719');
  await expect(page.locator('.zone-fiche')).toContainText('n’a pas pu être chargé');
  await expect(page.locator('.zone-fiche')).not.toContainText('sensible aux raccords');
  expect(erreurs).toEqual([]);
});
