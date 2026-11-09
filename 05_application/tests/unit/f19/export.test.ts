// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';
import { reduire } from '../../../src/core/state/reducteur';
import { ETAT_INITIAL } from '../../../src/core/state/etat';
import { celluleCsv, creerRapport, rapportCsv, rapportJson } from '../../../src/features/f19/rapport';
import { carteRapport, rapportHtml } from '../../../src/features/f19/impression';

const charger = async (cas = 'valid/complet') => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(JSON.stringify(r));
  const e = reduire(reduire(ETAT_INITIAL, { type: 'chargement/demarre', source: 'x' }), { type: 'chargement/termine', source: 'x', resultat: r });
  return { p: r.paquet, e };
};
// Relecture CSV réelle avec séparateur, guillemets doublés, nouvelles lignes et BOM.
function lireCsv(texte: string): string[][] {
  const lignes: string[][] = []; let ligne: string[] = [], champ = '', cite = false;
  texte = texte.replace(/^\ufeff/, '');
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i]!;
    if (c === '"') { if (cite && texte[i + 1] === '"') { champ += '"'; i++; } else cite = !cite; }
    else if (c === ';' && !cite) { ligne.push(champ); champ = ''; }
    else if (c === '\r' && texte[i + 1] === '\n' && !cite) { ligne.push(champ); lignes.push(ligne); ligne = []; champ = ''; i++; }
    else champ += c;
  }
  return lignes;
}

describe('F19 — portée et sérialisation', () => {
  it('sélection masquée et scénario conservés ; aucun objet hors portée', async () => {
    const { p, e } = await charger();
    let s = reduire(e, { type: 'selection/ajoutee', id: 'fixture_haies:0' });
    s = reduire(s, { type: 'selection/scenario-ajoute', id: 'fixture_restauration_0' });
    s = reduire(s, { type: 'filtres/modifies', filtres: { texte: 'introuvable' } });
    const r = creerRapport(p, s, 'selection', '2026-11-09T12:00:00Z');
    expect(r.objets.map(o => o.id)).toEqual(['fixture_haies:0']);
    expect(r.scenarios.map(x => x.id)).toEqual(['fixture_restauration_0']);
    expect(creerRapport(p, s, 'filtered').objets).toHaveLength(0);
    const svg = carteRapport(r);
    expect(svg).toContain('fixture_haies:0');
    expect(svg).toContain('fixture_candidats:0'); // contexte explicite du scénario, pas un objet ajouté à la portée
    expect(svg).not.toContain('fixture_haies:1');
    expect(r.limites_export.join(' ')).toContain('jamais additionnés');
  });
  it('CSV relu : IDs, accents, sources, paramètres et valeurs exactes ; JSON conserve null et zéro', async () => {
    const { p, e } = await charger('valid/priorites');
    const r = creerRapport(p, e, 'filtered', '2026-11-09T12:00:00Z');
    const lignes = lireCsv(rapportCsv(r));
    const entete = lignes.shift()!;
    const index = (s: string) => entete.indexOf(s);
    const objets = lignes.filter(l => l[index('ligne_type')] === 'troncon');
    expect(objets.map(l => JSON.parse(l[index('id_json')]!))).toEqual(r.objets.map(o => o.id));
    for (const l of objets) {
      const source = r.objets.find(o => o.id === l[index('id')])!;
      expect(Number(l[index('longueur_m')])).toBe('longueur_m' in source.properties ? source.properties.longueur_m : 0);
    }
    const contexte = JSON.parse(lignes[0]![index('details_json')]!);
    expect(contexte.metadata.parametres).toEqual(p.metadata.parametres);
    expect(contexte.metadata.fictif).toBe(true);
    expect(contexte.priorites_methode.reference_paires).toBe(1);
    const retour = JSON.parse(rapportJson(r));
    expect(retour.objets.find((o: {id:string}) => o.id === 'fixture_haies:1').priorite.valeur).toBe(0);
    expect(retour.objets.find((o: {id:string}) => o.id === 'fixture_haies:5').priorite).toBeNull();
    expect(rapportJson(r)).toBe(rapportJson(creerRapport(p, e, 'filtered', r.exporte_le)));
  });
  it('cellules textuelles sensibles aux formules, accents, séparateurs et retours ligne protégés', () => {
    for (const s of ['=1+2', '+cmd', '-abc', '@SUM(A1)', '\t=1', '  =1', '\ntexte'])
      expect(lireCsv(celluleCsv(s) + '\r\n')[0]![0]).toBe("'" + s);
    expect(lireCsv(celluleCsv('Orne ; "haie"\nété') + '\r\n')[0]![0]).toBe('Orne ; "haie"\nété');
    expect(celluleCsv(-1)).toBe('"-1"');
    expect(celluleCsv(0)).toBe('"0"');
    expect(celluleCsv(null)).toBe('"non calculé"');
    const id = '=IDdangereux';
    expect(JSON.parse(lireCsv(celluleCsv(JSON.stringify(id)) + '\r\n')[0]![0]!)).toBe(id);
  });
  it('fiche unique : explications et références identiques à F10, SVG local et texte échappé', async () => {
    const { p, e } = await charger('valid/priorites');
    const r = creerRapport(p, reduire(e, { type: 'selection/ajoutee', id: 'fixture_haies:0' }), 'selection');
    expect(r.objets[0]!.explication!.faits.length).toBeGreaterThan(0);
    const page = rapportHtml({ ...r, metadata: { ...r.metadata, source: '<script>alert(1)</script>' } });
    expect(page).toContain('&lt;script&gt;');
    expect(page).not.toContain('<script>');
    expect(page).toContain('Données fictives');
    expect(page).toContain('priorites.json');
    expect(page).toContain('<svg');
    expect(page).not.toMatch(/<(script|link|img)\b/);
  });
  it('longue liste : tous les objets exportés, sans troncature aux 200 lignes de l’écran', async () => {
    const { p, e } = await charger();
    const troncons = Array.from({length:250}, (_,i) => ({...p.troncons[0]!, properties:{...p.troncons[0]!.properties,id:`long:${i}`,source_uid:`long:${i}`}}));
    const paquet = { ...p, troncons, index:{...p.index,troncons:new Map(troncons.map(t=>[t.properties.id,t]))} };
    const etat = { ...e, chargement:{etat:'pret' as const,source:'x',paquet} };
    const r=creerRapport(paquet,etat,'filtered');
    expect(r.objets).toHaveLength(250);
    expect(rapportHtml(r)).toContain('long:249');
    expect(lireCsv(rapportCsv(r)).filter(l=>l[0]==='troncon')).toHaveLength(250);
  });
  it('sélection vide, boisement et références périmées signalés sans nombres inventés', async()=>{
    const {p,e}=await charger();
    expect(creerRapport(p,e,'selection').objets).toEqual([]);
    const s={...e,selectionPersonnelle:[p.boisements[0]!.properties.id,'absent']};
    const r=creerRapport(p,s,'selection');
    expect(r.objets[0]!.genre).toBe('boisement');
    expect(r.objets[0]!.priorite).toBeNull();
    expect(r.portee.idsInconnus).toEqual(['absent']);
  });
});
