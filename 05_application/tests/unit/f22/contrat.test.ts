// @vitest-environment node
/** Règles du contrat v0.2/v0.3 : validation à l’exécution (F22). */
import { describe, expect, it } from 'vitest';
import { empreinteParametres, jsonCanonique } from '../../../src/core/data/canonique';
import { validerCoeur, validerExtension, type FichiersBruts } from '../../../src/core/data/valider';
import type { Troncon } from '../../../src/core/contracts/v0_2';
import { lireFixture } from '../../integration/lecteur-fichiers';

async function coeur(cas: string): Promise<{ troncons: any; boisements: any; scenarios: any; metadata: any }> {
  const [troncons, boisements, scenarios, metadata] = await Promise.all(
    ['troncons.geojson', 'boisements.geojson', 'scenarios.json', 'metadata.json'].map(f => lireFixture(cas, f)),
  );
  return { troncons, boisements, scenarios, metadata } as never;
}
const codes = (b: FichiersBruts): string[] => validerCoeur(b).problemes.filter(p => p.gravite === 'erreur').map(p => p.code);

describe('empreinte des paramètres', () => {
  it('reproduit exactement l’empreinte Python du paquet réel L2', async () => {
    // Valeurs recopiées de 05_application/data/metadata.json (branche l2/diagnostic-h11-2016, 0c5cfb9).
    const parametres = { tolerance_raccord_m: 0, dmax_m: null, CR_inclus: false, statut: 'diagnostic de contacts exacts, pas choix écologique' };
    expect(await empreinteParametres({ ...parametres, parametres_hash: 'ignoré' })).toBe('cb423ff20342903dd054d319df0e35b7c721ec89d2322e389ef9d4f62d0a9827');
  });
  it('trie les clés à tous les niveaux et conserve l’ordre des listes', () => {
    expect(jsonCanonique({ b: [2, 1], a: { d: null, c: 'é' } })).toBe('{"a":{"c":"é","d":null},"b":[2,1]}');
  });
});

describe('null, zéro et liste vide restent distincts', () => {
  it('dpc = null accepté sans indicateur ; dpc = 0 refusé sans indicateur', async () => {
    const b = await coeur('valid/sans-indicateur');
    expect(codes(b)).toEqual([]);
    b.troncons.features[0].properties.dpc = 0;
    expect(codes(b)).toEqual(['valeur_sans_indicateur']);
  });
  it('dpc = 0 accepté quand un indicateur est défini (résultat calculé nul)', async () => {
    const b = await coeur('valid/complet');
    expect(b.troncons.features.some((f: Troncon) => f.properties.dpc === 0)).toBe(true);
    expect(b.troncons.features.some((f: Troncon) => f.properties.dpc === null)).toBe(true);
    expect(codes(b)).toEqual([]);
  });
  it('clé absente ≠ null', async () => {
    const b = await coeur('valid/sans-indicateur');
    delete b.troncons.features[0].properties.composante_id;
    expect(codes(b)).toEqual(['champ_manquant']);
  });
  it('scenarios = [] accepté ; scenarios absent refusé', async () => {
    const b = await coeur('valid/sans-indicateur');
    expect(b.scenarios.scenarios).toEqual([]);
    expect(codes(b)).toEqual([]);
    delete b.scenarios.scenarios;
    expect(codes(b)).toEqual(['champ_manquant']);
  });
});

describe('règles sémantiques', () => {
  it('identifiant de boisement identique à un tronçon refusé', async () => {
    const b = await coeur('valid/complet');
    b.boisements.features[0].properties.id = b.troncons.features[0].properties.id;
    b.boisements.features[0].properties.source_uid = b.troncons.features[0].properties.id;
    expect(codes(b)).toContain('id_duplique');
  });
  it('id différent de source_uid refusé (règle v0.2 objet source entier)', async () => {
    const b = await coeur('valid/sans-indicateur');
    b.troncons.features[0].properties.id = 'inconnu';
    expect(codes(b)).toContain('id_different_source');
  });
  it('surface en hectares détectée', async () => {
    const b = await coeur('valid/complet');
    b.boisements.features[0].properties.surface_m2 /= 10_000;
    expect(codes(b)).toEqual(['unite_incoherente']);
  });
  it('valeur d’indicateur de scénario sans indicateur défini refusée', async () => {
    const b = await coeur('valid/complet');
    b.metadata.indicateur = null;
    b.troncons.features.forEach((f: { properties: { dpc: number | null } }) => (f.properties.dpc = null));
    expect(codes(b)).toContain('valeur_sans_indicateur');
  });
  it('unité de scénario différente de celle de l’indicateur refusée', async () => {
    const b = await coeur('valid/complet');
    b.scenarios.scenarios.forEach((s: { unite: string }) => (s.unite = 'm'));
    expect(codes(b)).toContain('unite_incoherente');
  });
  it('scénario « fictif » dans un paquet réel refusé', async () => {
    const b = await coeur('valid/complet');
    b.metadata.fictif = false;
    expect(codes(b)).toContain('fictif_mal_signale');
  });
  it('longueur de scénario différente de la somme : avertissement, pas erreur', async () => {
    const b = await coeur('valid/complet');
    b.scenarios.scenarios[0].longueur_m *= 2;
    const r = validerCoeur(b);
    expect(r.ok).toBe(true);
    expect(r.problemes.map(p => p.code)).toEqual(['longueur_scenario_differente']);
  });
  it('version inconnue refusée avec message de migration', async () => {
    const b = await coeur('valid/sans-indicateur');
    b.metadata.schema_version = '0.4';
    const r = validerCoeur(b);
    expect(r.problemes[0]?.code).toBe('version_inattendue');
    expect(r.problemes[0]?.message).toContain('migration');
  });
  it('erreurs massives résumées (pas 15 000 lignes)', async () => {
    const b = await coeur('valid/sans-indicateur');
    const f = b.troncons.features[0];
    b.troncons.features = Array.from({ length: 100 }, () => structuredClone(f));
    const r = validerCoeur(b);
    expect(r.problemes.length).toBeLessThanOrEqual(21);
    expect(r.problemes.at(-1)?.message).toContain('79 autre(s)');
  });
  it('la validation ne modifie pas son entrée', async () => {
    const b = await coeur('valid/complet');
    const avant = structuredClone(b);
    validerCoeur(b);
    expect(b).toEqual(avant);
  });
});

describe('extensions v0.3', () => {
  const index = async (): Promise<Map<string, Troncon>> => {
    const t = (await lireFixture('valid/complet', 'troncons.geojson')) as { features: Troncon[] };
    return new Map(t.features.map(f => [f.properties.id, f]));
  };
  it('historique : membre 2016 absent du catalogue refusé', async () => {
    const h = (await lireFixture('valid/complet', 'historique.json')) as any;
    h.appariements[0].membres[1].source_uid = 'fixture_absent:0';
    const r = validerExtension('historique', 'historique.json', h, await index(), 2016);
    expect(r.problemes.map(p => p.code)).toContain('reference_orpheline');
  });
  it('variantes : rang sans valeur refusé', async () => {
    const v = (await lireFixture('valid/complet', 'variantes.json')) as any;
    v.variantes[0].valeurs[0].valeur = null;
    const r = validerExtension('variantes', 'variantes.json', v, await index(), 2016);
    expect(r.problemes.map(p => p.code)).toContain('valeur_interdite');
  });
  it('communes : code INSEE numérique (non texte) refusé', async () => {
    const c = (await lireFixture('valid/complet', 'communes.geojson')) as any;
    c.features[0].properties.code = 99001;
    const r = validerExtension('communes', 'communes.geojson', c, await index(), 2016);
    expect(r.ok).toBe(false);
  });
  it('sources : « candidate » et « controlee » acceptées, autre statut refusé', async () => {
    const s = (await lireFixture('valid/complet', 'sources.json')) as any;
    expect(validerExtension('sources', 'sources.json', s, await index(), 2016).ok).toBe(true);
    s.sources[1].statut = 'validee';
    expect(validerExtension('sources', 'sources.json', s, await index(), 2016).ok).toBe(false);
  });
});
