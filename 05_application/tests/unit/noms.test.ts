// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { nomCourt, numeroCourt } from '../../src/shared/format/noms';

describe('noms courts', () => {
  it('numéro final après « : »', () => {
    expect(nomCourt('drealnorm_haies_n2000_fr2502014_2016_l_061:6271')).toBe('Haie 6271');
    expect(nomCourt('drealnorm_zboisees_n2000_fr2502014_2016_s_061:12', 'Boisement')).toBe('Boisement 12');
    expect(numeroCourt('couche:00')).toBe('00');
  });
  it('identifiant sans numéro final : conservé tel quel', () => {
    expect(nomCourt('sans_numero')).toBe('sans_numero');
    expect(nomCourt('couche:abc')).toBe('couche:abc');
  });
});
