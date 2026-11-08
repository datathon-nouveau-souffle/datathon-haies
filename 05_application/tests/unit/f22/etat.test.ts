// @vitest-environment node
/** État partagé : actions, sélecteurs, immuabilité du paquet source. */
import { beforeAll, describe, expect, it } from 'vitest';
import type { PaquetDonnees, ResultatChargement } from '../../../src/core/contracts/modele';
import { chargerPaquet } from '../../../src/core/data/charger';
import { ETAT_INITIAL, type Action, type EtatApplication } from '../../../src/core/state/etat';
import { creerMagasin, chargerDans } from '../../../src/core/state/magasin';
import { reduire } from '../../../src/core/state/reducteur';
import {
  selectEmprise,
  selectExportScope,
  selectIdsFiltres,
  selectObjetSelectionne,
  selectScenarioActif,
  selectSelectionPersonnelle,
  selectTronconsFiltres,
} from '../../../src/core/state/selecteurs';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

let complet: ResultatChargement;
let paquet: PaquetDonnees;
const etatCharge = (r: ResultatChargement = complet): EtatApplication =>
  [
    { type: 'chargement/demarre', source: 'x' },
    { type: 'chargement/termine', source: 'x', resultat: r },
  ].reduce<EtatApplication>((e, a) => reduire(e, a as Action), ETAT_INITIAL);

beforeAll(async () => {
  complet = await chargerPaquet(baseFixture('valid/complet'), { lecteur: lecteurFichiers });
  if (complet.etat !== 'pret') throw new Error('fixture complète non chargée');
  paquet = complet.paquet;
});

describe('chargement', () => {
  it('ignore la réponse tardive d’un chargement remplacé', () => {
    let e = reduire(ETAT_INITIAL, { type: 'chargement/demarre', source: 'a' });
    e = reduire(e, { type: 'chargement/demarre', source: 'b' });
    const apres = reduire(e, { type: 'chargement/termine', source: 'a', resultat: complet });
    expect(apres).toBe(e);
  });
  it('un nouveau paquet réinitialise sélection, scénario, filtres, secteur ; garde la sélection personnelle', () => {
    let e = etatCharge();
    e = reduire(e, { type: 'objet/selectionne', id: 'fixture_haies:1' });
    e = reduire(e, { type: 'filtres/modifies', filtres: { natures: ['haie'] } });
    e = reduire(e, { type: 'selection/ajoutee', id: 'fixture_haies:1' });
    e = reduire(e, { type: 'chargement/demarre', source: 'y' });
    e = reduire(e, { type: 'chargement/termine', source: 'y', resultat: complet });
    expect(e.objetId).toBeNull();
    expect(e.filtres.natures).toEqual([]);
    expect(e.selectionPersonnelle).toEqual(['fixture_haies:1']);
  });
});

describe('sélection et scénario', () => {
  it('sélectionne un tronçon ou un boisement connu ; ignore un identifiant inconnu (même référence)', () => {
    const e = etatCharge();
    expect(selectObjetSelectionne(reduire(e, { type: 'objet/selectionne', id: 'fixture_haies:0' }))?.genre).toBe('troncon');
    expect(selectObjetSelectionne(reduire(e, { type: 'objet/selectionne', id: 'fixture_bois:1' }))?.genre).toBe('boisement');
    expect(reduire(e, { type: 'objet/selectionne', id: 'inconnu' })).toBe(e);
  });
  it('scénario : bascule avant/après, valeur null jamais remplacée par 0', () => {
    let e = reduire(etatCharge(), { type: 'scenario/choisi', id: 'fixture_retrait_1' });
    expect(selectScenarioActif(e)).toMatchObject({ vue: 'avant', valeur: 1 });
    e = reduire(e, { type: 'scenario/vue', vue: 'apres' });
    expect(selectScenarioActif(e)?.valeur).toBe(0.82);
    expect(selectScenarioActif(e)?.troncons.map(t => t.properties.id)).toEqual(['fixture_haies:1']);
  });
  it('changer de vue sans scénario ne fait rien', () => {
    const e = etatCharge();
    expect(reduire(e, { type: 'scenario/vue', vue: 'apres' })).toBe(e);
  });
});

describe('filtres', () => {
  it('combine nature, état, composante et texte', () => {
    let e = etatCharge();
    expect(selectIdsFiltres(e)).toHaveLength(8);
    e = reduire(e, { type: 'filtres/modifies', filtres: { natures: ['haie'], etats: ['existant'] } });
    expect(selectIdsFiltres(e)).toHaveLength(5);
    e = reduire(e, { type: 'filtres/modifies', filtres: { composanteId: 'c2' } });
    expect(selectIdsFiltres(e)).toEqual(['fixture_haies:4']);
    e = reduire(e, { type: 'filtres/reinitialises' });
    e = reduire(e, { type: 'filtres/modifies', filtres: { texte: '  CANDIDATS ' } });
    expect(selectIdsFiltres(e)).toEqual(['fixture_candidats:0', 'fixture_candidats:1']);
  });
  it('filtres identiques : même état, liste mémorisée', () => {
    const e = reduire(etatCharge(), { type: 'filtres/modifies', filtres: { natures: ['CR'] } });
    expect(reduire(e, { type: 'filtres/modifies', filtres: { natures: ['CR'] } })).toBe(e);
    expect(selectTronconsFiltres(e)).toBe(selectTronconsFiltres(e));
  });
  it('liste filtrée vide ≠ paquet absent', () => {
    const e = reduire(etatCharge(), { type: 'filtres/modifies', filtres: { texte: 'aucun' } });
    expect(selectIdsFiltres(e)).toEqual([]);
    expect(selectExportScope(e, 'filtered')?.ids).toEqual([]);
    expect(selectExportScope(ETAT_INITIAL, 'filtered')).toBeNull();
  });
});

describe('secteur, sélection personnelle, export', () => {
  it('secteur accepté seulement si les communes sont disponibles et le code connu', () => {
    const e = etatCharge();
    expect(reduire(e, { type: 'secteur/choisi', code: '99001' }).secteur).toBe('99001');
    expect(reduire(e, { type: 'secteur/choisi', code: '14118' })).toBe(e);
  });
  it('sélection personnelle : identifiants inconnus signalés, jamais devinés', () => {
    let e = etatCharge();
    e = reduire(e, { type: 'selection/ajoutee', id: 'fixture_haies:2' });
    e = reduire(e, { type: 'selection/ajoutee', id: 'ancienne_version:7' });
    e = reduire(e, { type: 'selection/ajoutee', id: 'fixture_haies:2' });
    expect(selectSelectionPersonnelle(e)).toEqual({ connus: ['fixture_haies:2'], inconnus: ['ancienne_version:7'] });
    const scope = selectExportScope(e, 'selection');
    expect(scope).toMatchObject({ mode: 'selection', ids: ['fixture_haies:2'], fictif: true, version: { coeur: '0.2', manifeste: '0.3' } });
  });
  it('emprise d’un ensemble ; null si aucun identifiant connu', () => {
    const emp = selectEmprise(paquet, ['fixture_bois:0', 'fixture_bois:1']);
    expect(emp?.[0]).toBeCloseTo(0.4593, 4);
    expect(emp?.[2]).toBeCloseTo(0.4707, 4);
    expect(selectEmprise(paquet, ['inconnu'])).toBeNull();
  });
});

describe('le paquet source n’est jamais modifié', () => {
  it('paquet gelé en profondeur : toute écriture échoue', () => {
    expect(Object.isFrozen(paquet.troncons)).toBe(true);
    expect(Object.isFrozen(paquet.troncons[0]!.properties)).toBe(true);
    expect(() => {
      (paquet.troncons[0]!.properties as { dpc: number | null }).dpc = 42;
    }).toThrow(TypeError);
    expect(() => (paquet.troncons as unknown as unknown[]).push(1)).toThrow(TypeError);
  });
  it('une vue dérivée filtrée laisse le catalogue intact', () => {
    const avant = JSON.stringify(paquet.troncons);
    const e = reduire(etatCharge(), { type: 'filtres/modifies', filtres: { natures: ['CR'] } });
    selectTronconsFiltres(e);
    selectExportScope(e, 'filtered');
    expect(JSON.stringify(paquet.troncons)).toBe(avant);
    expect(paquet.troncons).toHaveLength(8);
  });
});

describe('magasin', () => {
  it('notifie seulement quand l’état change ; désabonnement effectif', async () => {
    const m = creerMagasin();
    let n = 0;
    const stop = m.abonner(() => n++);
    await chargerDans(m, baseFixture('valid/complet'), { lecteur: lecteurFichiers });
    expect(m.lire().chargement.etat).toBe('pret');
    expect(n).toBe(2);
    m.envoyer({ type: 'objet/selectionne', id: 'inconnu' });
    expect(n).toBe(2);
    stop();
    m.envoyer({ type: 'objet/selectionne', id: 'fixture_haies:0' });
    expect(n).toBe(2);
  });
});
