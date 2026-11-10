// @vitest-environment node
/** A2 : histogrammes par classe ; bornes incluses pour l’influence, semi-ouvertes pour la longueur. */
import { expect, it } from 'vitest';
import { histogramme } from '../../../src/features/f15/plages';

it('longueur : [bas, haut[ et dernière classe ouverte', () => {
  const classes = [{ bas: 0, haut: 50, libelle: '' }, { bas: 50, haut: 100, libelle: '' }, { bas: 100, haut: Infinity, libelle: '' }];
  expect(histogramme([0, 49.9, 50, 99, 100, 5000], classes, false)).toEqual([2, 2, 2]);
});
it('influence : 0 isolé, classes entières incluses', () => {
  const classes = [{ bas: 0, haut: 0, libelle: '' }, { bas: 1, haut: 5, libelle: '' }, { bas: 6, haut: 280, libelle: '' }];
  expect(histogramme([0, 0, 1, 5, 6, 280], classes, true)).toEqual([2, 2, 2]);
});
