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
it('nom court : « Haie 5 » et « 5 » trouvent la haie ; numéro ambigu non résolu ; code INSEE d’abord aux communes', async () => {
  const r = await chargerPaquet(baseFixture('valid/secteurs'), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error('fixture');
  const chercher = creerIndex(r.paquet);
  expect(chercher('Haie 5')[0]).toMatchObject({ genre: 'haie', id: 'fixture_haies:5', nom: 'Haie 5' });
  expect(chercher('haie5')[0]?.id).toBe('fixture_haies:5');
  expect(chercher('5').some(x => x.id === 'fixture_haies:5')).toBe(true);
  // « 1 » existe dans deux couches (haies et candidats) : pas de choix arbitraire.
  expect(chercher('Haie 1').some(x => x.genre === 'haie')).toBe(false);
  expect(chercher('99002')[0]?.genre).toBe('commune');
});
