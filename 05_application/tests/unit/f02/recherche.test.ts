// @vitest-environment node
import { expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { creerIndex } from '../../../src/features/f02';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';
it('accents, homonymes départagés par code, préfixes et ID exact', async () => {
  const r = await chargerPaquet(baseFixture('valid/secteurs'), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error('fixture');
  const chercher = creerIndex(r.paquet);
  expect(chercher('éCOLE')).toEqual(chercher('ecole'));
  expect(chercher('ecole').map(x=>x.id)).toEqual(['99001','99002']);
  expect(chercher('99002')[0]?.couverture).toBe('partielle');
  expect(chercher('fixture_haies:1')[0]?.genre).toBe('haie');
  expect(chercher('fixture_haies:')).toEqual([]);
  expect(chercher('Paris')).toEqual([]);
});
