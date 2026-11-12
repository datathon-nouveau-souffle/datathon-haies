// @vitest-environment node
/** F09 — contrat priorites 1.0, index, tri/filtre et fidélité au produit du pipeline (étape 12). */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { validerExtension } from '../../../src/core/data/valider';
import { ETAT_INITIAL } from '../../../src/core/state/etat';
import { reduire } from '../../../src/core/state/reducteur';
import { selectFiltresActifs, selectIdsFiltres } from '../../../src/core/state/selecteurs';
import { celluleInfluence, indexPriorites, libelleCourt, resumer } from '../../../src/features/f09';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

const charger = async (cas: string) => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(r.etat);
  return r;
};
const sha = (f: string) => createHash('sha256').update(readFileSync(f)).digest('hex');

describe('F09 — priorités structurelles', () => {
  it('data/priorites.json est la copie exacte du produit du pipeline (aucune modification)', () => {
    expect(sha('data/priorites.json')).toBe(sha('../04_pipeline/priorite/reference/priorites.json'));
  });

  it('le produit réel passe le contrat : 15 520 parents, référence 2 719, maximum 280 paires', () => {
    const brut = JSON.parse(readFileSync('data/priorites.json', 'utf8'));
    const t = JSON.parse(readFileSync('data/troncons.geojson', 'utf8')) as { features: { properties: { id: string } }[] };
    const troncons = new Map(t.features.map(f => [f.properties.id, f as never]));
    const v = validerExtension('priorites', 'priorites.json', brut, troncons, 2016);
    expect(v.problemes).toEqual([]);
    expect(brut.valeurs).toHaveLength(15_520);
    expect(brut.reference_paires).toBe(2719);
    expect(brut.valeurs[0]).toMatchObject({ paires_perdues: 280, rang: 1 });
    expect(brut.valeurs.filter((x: { paires_perdues: number }) => x.paires_perdues > 0)).toHaveLength(397);
  });

  it('refuse valeur incohérente, rang non dense, référence nulle avec valeur, métrique dPC et millésime différent', () => {
    const base = JSON.parse(readFileSync('fixtures/valid/priorites/priorites.json', 'utf8'));
    const troncons = new Map(['fixture_haies:0', 'fixture_haies:1', 'fixture_haies:2', 'fixture_haies:3', 'fixture_haies:4', 'fixture_haies:5'].map(id => [id, {} as never]));
    const ok = (b: unknown, m = 2016) => validerExtension('priorites', 'priorites.json', b, troncons, m);
    const r = ok(base);
    expect(r.ok).toBe(true);
    expect(r.problemes.map(p => p.code)).toEqual(['resultat_absent']); // croissillon absent : avertissement, pas zéro
    const muter = (f: (b: typeof base) => void) => { const c = structuredClone(base); f(c); return ok(c).problemes.filter(p => p.gravite === 'erreur').map(p => p.code); };
    expect(muter(b => (b.valeurs[0].valeur = 50))).toContain('valeur_interdite');
    expect(muter(b => b.valeurs.slice(2).forEach((x: { rang: number }) => (x.rang = 3)))).toContain('rang_incoherent');
    expect(muter(b => (b.valeurs[0].rang = null))).toContain('rang_incoherent');
    expect(muter(b => { b.reference_paires = 0; b.valeurs.forEach((x: { paires_perdues: number }) => (x.paires_perdues = 0)); })).toContain('valeur_interdite');
    expect(muter(b => (b.metric_id = 'dpc'))).toContain('version_inattendue');
    expect(muter(b => b.valeurs.push({ source_uid: 'inconnu', paires_perdues: 0, valeur: 0, rang: 2 }))).toContain('reference_orpheline');
    expect(ok(base, 2010).ok).toBe(false);
  });

  it('cellules : positif, zéro calculé et non calculé restent distincts', async () => {
    const r = await charger('valid/priorites');
    const i = indexPriorites(r.paquet);
    expect(i).not.toBeNull();
    expect(celluleInfluence(i, 'fixture_haies:0')?.replace(/\s/gu, ' ')).toBe('1 paire (100 %)');
    expect(celluleInfluence(i, 'fixture_haies:1')).toBe('0 (calculé)');
    expect(celluleInfluence(i, 'fixture_haies:5')).toBeNull();
    expect(resumer(i!, r.paquet.troncons.map(t => t.properties.id))).toMatchObject({ total: 6, positifs: 2, nuls: 3, nonCalcules: 1 });
    expect(libelleCourt('drealnorm_haies_n2000_fr2502014_2016_l_061:6271')).toBe('Haie …:6271');
  });

  it('tri par influence stable (ex æquo par ID, non calculés en dernier) et filtre d’effet', async () => {
    const r = await charger('valid/priorites');
    let e = reduire(reduire(ETAT_INITIAL, { type: 'chargement/demarre', source: 's' }), { type: 'chargement/termine', source: 's', resultat: r });
    e = reduire(e, { type: 'filtres/modifies', filtres: { tri: 'influence-decroissante' } });
    expect(selectIdsFiltres(e)).toEqual(['fixture_haies:0', 'fixture_haies:2', 'fixture_haies:1', 'fixture_haies:3', 'fixture_haies:4', 'fixture_haies:5']);
    expect(selectFiltresActifs(e)).toBe(false);
    for (const [effet, ids] of [['positif', ['fixture_haies:0', 'fixture_haies:2']], ['nul', ['fixture_haies:1', 'fixture_haies:3', 'fixture_haies:4']], ['non_calcule', ['fixture_haies:5']]] as const) {
      const f = reduire(e, { type: 'filtres/modifies', filtres: { effet } });
      expect(selectIdsFiltres(f), effet).toEqual(ids);
      expect(selectFiltresActifs(f)).toBe(true);
    }
  });

  it('sans extension (paquet historique ou fixture L2) : aucun index, tri d’influence = tous non calculés', async () => {
    const r = await charger('valid/sans-indicateur');
    expect(indexPriorites(r.paquet)).toBeNull();
    let e = reduire(reduire(ETAT_INITIAL, { type: 'chargement/demarre', source: 's' }), { type: 'chargement/termine', source: 's', resultat: r });
    e = reduire(e, { type: 'filtres/modifies', filtres: { effet: 'positif' } });
    expect(selectIdsFiltres(e)).toEqual([]);
  });

  it('le champ dpc et metadata.indicateur ne sont jamais remplis par les priorités', async () => {
    const r = await charger('valid/priorites');
    expect(r.paquet.metadata.indicateur).toBeNull();
    expect(r.paquet.troncons.every(t => t.properties.dpc === null)).toBe(true);
  });
});
