// @vitest-environment node
/** F10 — chaque phrase cite des champs renseignés ; positif, zéro, absent et indisponible couverts. */
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { expliquer, texteExplication } from '../../../src/features/f10';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

const charger = async (cas: string) => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(r.etat);
  return r.paquet;
};

describe('F10 — explications déterministes', () => {
  it('liaison unique : valeur, absence d’autre chemin, rang et ex æquo, chacun avec ses champs', async () => {
    const p = await charger('valid/priorites');
    const x = expliquer(p, p.index.troncons.get('fixture_haies:0')!);
    expect(x.etat).toBe('positif');
    expect(x.faits[0]!.texte.replace(/\s/gu, ' ')).toContain('1 liaison entre bois sur 1 est coupée');
    expect(x.faits[0]!.refs.map(r => r.valeur)).toEqual(['1', '1', '100', '2016']);
    expect(x.faits[1]!.texte).toContain('Aucun autre chemin');
    expect(x.faits[2]!.texte.replace(/\s/gu, ' ')).toContain('1 autre haie au même rang');
    for (const ph of [...x.faits, ...x.reserves]) expect(ph.refs.length, ph.texte).toBeGreaterThan(0);
    expect(x.reserves.map(r => r.texte).join(' ')).toContain('Fiabilité du classement non évaluée');
    expect(texteExplication(x).join(' ')).not.toMatch(/espèces? (sauv|protég)/);
  });

  it('alternative ou isolée (0 calculé) : jamais « sans intérêt », pas d’affirmation d’alternative', async () => {
    const p = await charger('valid/priorites');
    for (const id of ['fixture_haies:1', 'fixture_haies:4']) {
      const x = expliquer(p, p.index.troncons.get(id)!);
      expect(x.etat).toBe('nul');
      const t = texteExplication(x).join(' ');
      expect(t).toContain('aucune des 1 liaisons entre bois n’est coupée');
      expect(t).toContain('ne signifie pas qu’une haie est sans intérêt écologique');
      expect(t).not.toContain('Aucun autre chemin');
    }
  });

  it('absente du produit : « non calculée », aucune valeur inventée', async () => {
    const p = await charger('valid/priorites');
    const x = expliquer(p, p.index.troncons.get('fixture_haies:5')!);
    expect(x.etat).toBe('non_calcule');
    expect(texteExplication(x).join(' ')).not.toMatch(/\d+ liaisons? entre bois sur/);
  });

  it('paquet sans priorités : indisponible avec la raison', async () => {
    const p = await charger('valid/sans-indicateur');
    const x = expliquer(p, p.troncons[0]!);
    expect(x.etat).toBe('indisponible');
    expect(x.faits[0]!.texte).toContain('référence L2 2016');
  });
});
