// @vitest-environment node
/** A1 : interpolation de la rampe et normalisation logarithmique (1 → 0, max → 1). */
import { describe, expect, it } from 'vitest';
import { couleurRampe, normaliserLog } from '../../src/map/rampe';

const PALIERS = ['#9c8452', '#9a6a3c', '#8a4b2c', '#6e3324', '#4a2420'];

describe('rampe A1', () => {
  it('bornes exactes et milieu sur un palier', () => {
    expect(couleurRampe(0, PALIERS)).toBe('#9c8452');
    expect(couleurRampe(1, PALIERS)).toBe('#4a2420');
    expect(couleurRampe(0.5, PALIERS)).toBe('#8a4b2c');
    expect(couleurRampe(-1, PALIERS)).toBe('#9c8452');
    expect(couleurRampe(2, PALIERS)).toBe('#4a2420');
  });
  it('échelle logarithmique : 1 → 0, √max → 0,5, max → 1', () => {
    expect(normaliserLog(1, 280)).toBe(0);
    expect(normaliserLog(280, 280)).toBeCloseTo(1);
    expect(normaliserLog(Math.sqrt(280), 280)).toBeCloseTo(0.5);
    expect(normaliserLog(5, 1)).toBe(1);
  });
});
