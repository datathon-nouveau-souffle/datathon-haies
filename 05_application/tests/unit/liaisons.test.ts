import { describe, expect, it } from 'vitest';
import { classeLiaisons, classesLiaisons, GRIS_LIAISONS } from '../../src/core/data/liaisons';

describe('classes du mode « Liaisons coupées si elle disparaît »', () => {
  const valeurs = [0, 0, 0, 1, 1, 2, 2, 3, 5, 9, 12, 20, 30, 280, null];
  const c = classesLiaisons(valeurs);

  it('les seuils viennent des quartiles des valeurs strictement positives', () => {
    // positives triées : 1 1 2 2 3 5 9 12 20 30 280 (11 valeurs) → q25 = 2, q50 = 5, q75 = 12
    expect(c.bornes).toEqual([2, 5, 12]);
    expect(c.classes.map(k => k.nom)).toEqual([GRIS_LIAISONS.nom, '1 à 2', '3 à 5', '6 à 12', '13 et plus']);
  });

  it('classe : 0 → gris, positif → classe vive, null → non calculé (jamais confondu avec zéro)', () => {
    expect(classeLiaisons(0, c)).toBe(0);
    expect(classeLiaisons(1, c)).toBe(1);
    expect(classeLiaisons(2, c)).toBe(1);
    expect(classeLiaisons(3, c)).toBe(2);
    expect(classeLiaisons(12, c)).toBe(3);
    expect(classeLiaisons(13, c)).toBe(4);
    expect(classeLiaisons(280, c)).toBe(4);
    expect(classeLiaisons(null, c)).toBe(-1);
    expect(classeLiaisons(undefined, c)).toBe(-1);
  });

  it('gris fin ; classes vives plus épaisses et de couleurs distinctes', () => {
    const [gris, ...vives] = c.classes;
    expect(gris!.epaisseur).toBeLessThan(Math.min(...vives.map(k => k.epaisseur)));
    expect(new Set(c.classes.map(k => k.couleur)).size).toBe(c.classes.length);
  });

  it('peu de valeurs distinctes : moins de classes, aucune classe vide', () => {
    expect(classesLiaisons([0, 1, 1, 1]).classes.map(k => k.nom)).toEqual([GRIS_LIAISONS.nom, '1 et plus']);
    expect(classesLiaisons([0, 0]).classes).toHaveLength(2);
    expect(classesLiaisons([]).bornes).toEqual([]);
  });
});
