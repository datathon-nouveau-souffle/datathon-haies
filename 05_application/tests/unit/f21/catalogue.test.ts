// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { DEFINITIONS, catalogue, sourceDeCouche } from '../../../src/features/f21';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

const charger = async (cas: string) => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(cas);
  return r.paquet;
};

describe('F21 — catalogue des sources', () => {
  it('paquet complet : chaque couche présente a une source', async () => {
    const p = await charger('valid/complet');
    const c = catalogue(p);
    expect(c.alerte).toBeNull();
    expect(c.couchesSansSource).toEqual([]);
    expect(sourceDeCouche(p, 'troncons')?.source_id).toBe('fixture_haies');
  });

  it('paquet v0.2 sans catalogue : alerte explicite reprenant la provenance déclarée', async () => {
    const c = catalogue(await charger('valid/sans-indicateur'));
    expect(c.alerte).toContain('non fourni');
    expect(c.alerte).toContain('Fixture fictive');
    expect(c.couchesSansSource).toEqual(['troncons', 'boisements']);
  });

  it('catalogue présent mais incomplet : couche sans source signalée, jamais devinée', async () => {
    const p = await charger('valid/complet');
    const ext = p.extensions.sources;
    if (ext.etat !== 'disponible') throw new Error('sources');
    const sansCouches = { ...p, extensions: { ...p.extensions, sources: { etat: 'disponible' as const, donnees: { ...ext.donnees, sources: ext.donnees.sources.map(s => ({ ...s, couches: ['troncons'] })) } } } };
    expect(catalogue(sansCouches).couchesSansSource).toEqual(['boisements']);
  });

  it('chaque définition explique aussi son interprétation', () => {
    for (const d of Object.values(DEFINITIONS)) {
      expect(d.definition.length).toBeGreaterThan(20);
      expect(d.interpretation.length).toBeGreaterThan(20);
    }
    expect(DEFINITIONS.millesime.interpretation).toContain('récupération');
  });
});
