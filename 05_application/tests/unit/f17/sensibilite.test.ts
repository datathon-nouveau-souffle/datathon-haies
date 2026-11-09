// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { controleComparaison, etatStabilite, groupeTete, spearman } from '../../../src/core/data/sensibilite';
import { entreesFonction } from '../../../src/features/f22';
import { verifierSensibilite } from '../../../src/core/data/valider-sensibilite';
import type { FichierSensibilite } from '../../../src/core/contracts/sensibilite';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

const charger = async (cas = 'valid/sensibilite') => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(JSON.stringify(r));
  return r.paquet;
};
const produit = async () => {
  const p = await charger();
  const e = p.extensions.sensibilite;
  if (e.etat !== 'disponible') throw new Error(JSON.stringify(e));
  return { p, f: e.donnees };
};

describe('F17 — résultats D03, aucune géométrie calculée', () => {
  it('rapport hors navigateur accepté, top 50 = 56 avec égalités ; dénominateurs visibles', async () => {
    const { p, f } = await produit();
    expect(entreesFonction(p, 'F17').etat).toBe('disponibles');
    expect(p.fictif).toBe(true);
    expect(groupeTete(f.variantes[0]!.valeurs).size).toBe(56);
    expect(f.variantes.map(v => v.reference_paires)).toEqual([1000, 1100, 1100, 1100, 1100]);
  });
  it('Spearman utilise des rangs moyens, gère les séries constantes et petits effectifs', () => {
    expect(spearman([3, 2, 2, 1], [3, 3, 2, 1])).toBeCloseTo(5 / 6, 12);
    expect(spearman([1, 2], [2, 1])).toBe(-1);
    expect(spearman([1, 1], [2, 3])).toBeNull();
    expect(spearman([1], [1])).toBeNull();
    expect(spearman([], [])).toBeNull();
  });
  it('IDs permutés : mêmes statistiques et contrat accepté sans mutation', async () => {
    const { p, f } = await produit();
    const copie = structuredClone(f);
    copie.variantes.forEach(v => (v.valeurs as unknown[]).reverse());
    const avant = JSON.stringify(copie);
    expect(verifierSensibilite(copie, p.index.troncons, 2016)).toBeNull();
    expect(controleComparaison(copie.variantes[0]!, copie.variantes[1]!)).toEqual(f.variantes[1]!.comparaison);
    expect(JSON.stringify(copie)).toBe(avant);
  });
  it('D03 : chaque seuil et chaque variante centrale comptent ; 10 m ne décide pas', async () => {
    const { f } = await produit();
    const creer = (j: number | null, s: number | null) => ({ ...f, variantes: f.variantes.map(v => ({ ...v, comparaison: v.tolerance_m === 10 ? { jaccard: 0, spearman: -1 } : { jaccard: j, spearman: s } })) });
    expect(etatStabilite(creer(0.8, 0.9))).toBe('stable');
    expect(etatStabilite(creer(0.799999, 0.9))).toBe('sensible');
    expect(etatStabilite(creer(1, 0.899999))).toBe('sensible');
    expect(etatStabilite(creer(null, null))).toBe('non_evaluee');
    expect(etatStabilite({ ...creer(1, 1), variantes: creer(1, 1).variantes.filter(v => v.tolerance_m !== 2) })).toBe('non_evaluee');
  });
  it('null : calcul manquant, sans classement ni qualification de stabilité', async () => {
    const p = await charger('valid/sensibilite-incomplete');
    const e = p.extensions.sensibilite;
    expect(e.etat).toBe('disponible');
    if (e.etat !== 'disponible') return;
    expect(etatStabilite(e.donnees)).toBe('non_evaluee');
    expect(e.donnees.variantes[2]!.comparaison).toEqual({ jaccard: null, spearman: null });
  });
  it('zéro relié : valeurs et corrélations nulles ; groupe vide', async () => {
    const { p, f } = await produit();
    const vide: FichierSensibilite = { ...f, variantes: f.variantes.map(v => ({ ...v, reference_paires: 0, valeurs: v.valeurs.map(x => ({ ...x, paires_perdues: 0, valeur: null, rang: null })), comparaison: { jaccard: null, spearman: null } })) };
    expect(verifierSensibilite(vide, p.index.troncons, 2016)).toBeNull();
    expect(etatStabilite(vide)).toBe('non_evaluee');
    expect(groupeTete(vide.variantes[0]!.valeurs).size).toBe(0);
  });
  it.each(['univers', 'statistique', 'valeur', 'rang', 'fictif', 'regle', 'paquet', 'doublon'])('fichier refusé (%s) : carte disponible, F17 en erreur', async cas => {
    const p = await charger(`invalid/sensibilite-${cas}`);
    expect(p.extensions.sensibilite.etat).toBe('invalide');
    expect(entreesFonction(p, 'F17').etat).toBe('en_erreur');
    expect(entreesFonction(p, 'F01').etat).toBe('disponibles');
  });
  it('ancien format conservé, sans qualification D03 ; produit réel C1 déclaré', async () => {
    const p = await charger('valid/complet');
    expect(p.extensions.variantes.etat).toBe('disponible');
    expect(entreesFonction(p, 'F17').etat).toBe('indisponibles');
    const manifeste = JSON.parse(readFileSync(new URL('../../../data/paquet.json', import.meta.url), 'utf8'));
    expect(manifeste.fichiers.sensibilite).toBe('sensibilite.json');
  });
});

it('paquet déclaré réel en mémoire : référence D01 obligatoire et cohérente', async () => {
  const { p, f } = await produit();
  const ref = f.variantes[0]!;
  const fichiers = new Map<string, unknown>([
    ['metadata.json', { ...p.metadata, fictif: false }],
    ['paquet.json', { ...p.manifeste!, fictif: false, fichiers: { ...p.manifeste!.fichiers, priorites: 'priorites.json' } }],
    ['sensibilite.json', { ...f, fictif: false }],
    ['priorites.json', { schema_version: '1.0', fictif: false, millesime: 2016, metric_id: f.metric_id, unite: f.unite, reference_paires: ref.reference_paires, parametres: p.metadata.parametres, valeurs: ref.valeurs }],
  ]);
  const lire = async (url: string): Promise<Response> => {
    const nom = new URL(url).pathname.split('/').pop()!;
    return fichiers.has(nom) ? new Response(JSON.stringify(fichiers.get(nom))) : lecteurFichiers(url);
  };
  const r = await chargerPaquet(baseFixture('valid/sensibilite'), { lecteur: lire });
  expect(r.etat).toBe('pret');
  if (r.etat !== 'pret') return;
  expect(r.paquet.extensions.sensibilite.etat).toBe('disponible');
  // Autre produit D01 pourtant valide : changer son dénominateur et ses pourcentages.
  fichiers.set('priorites.json', { ...(fichiers.get('priorites.json') as Record<string, unknown>), reference_paires: 2000,
    valeurs: ref.valeurs.map(x => ({ ...x, valeur: 100 * x.paires_perdues! / 2000 })) });
  const autre = await chargerPaquet(baseFixture('valid/sensibilite'), { lecteur: lire });
  if (autre.etat !== 'pret') throw new Error(JSON.stringify(autre));
  expect(autre.paquet.extensions.priorites.etat).toBe('disponible');
  expect(autre.paquet.extensions.sensibilite.etat).toBe('invalide');
});
