// @vitest-environment node
/** F13 — scénarios de restauration : restauration seule, valeurs nulle/absente, bascule sans mutation. */
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { ETAT_INITIAL } from '../../../src/core/state/etat';
import { reduire } from '../../../src/core/state/reducteur';
import { selectScenarioActif } from '../../../src/core/state/selecteurs';
import { scenariosRestauration, valeurIndicateur, variationTexte } from '../../../src/features/f13';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

const charger = async (cas: string) => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(r.etat);
  return r;
};
const nbsp = (s: string | null) => s?.replace(/\s/gu, ' ') ?? null;

describe('F13 — scénarios de restauration', () => {
  it('seuls les scénarios de restauration sont proposés (retrait F11 exclu)', async () => {
    const r = await charger('valid/complet');
    expect(r.paquet.scenarios.map(s => s.type)).toEqual(['retrait', 'restauration']);
    expect(scenariosRestauration(r.paquet).map(s => s.id)).toEqual(['fixture_restauration_0']);
  });

  it('valeur nulle, zéro calculé et unité restent distincts ; variation seulement si les deux existent', () => {
    expect(valeurIndicateur(null, 'sans_unite')).toBe('non calculé');
    expect(valeurIndicateur(0, 'sans_unite')).toBe('0 (calculé)');
    expect(nbsp(valeurIndicateur(1.09, 'paires'))).toBe('1,09 paires');
    const base = { id: 's', type: 'restauration' as const, troncons_ids: ['x'], longueur_m: 1, unite: 'sans_unite', statut: 'fictif' as const };
    expect(variationTexte({ ...base, indicateur_avant: 1, indicateur_apres: null })).toBeNull();
    expect(nbsp(variationTexte({ ...base, indicateur_avant: 1, indicateur_apres: 1.09 }))).toBe('+0,09 (+9 %)');
    expect(nbsp(variationTexte({ ...base, indicateur_avant: 0, indicateur_apres: 2 }))).toBe('+2'); // pas de % sur référence nulle
  });

  it('bascule réversible : même scénario, valeurs avant/après du même modèle, paquet inchangé, remise à zéro', async () => {
    const r = await charger('valid/complet');
    const gele = JSON.stringify(r.paquet.scenarios);
    let e = reduire(reduire(ETAT_INITIAL, { type: 'chargement/demarre', source: 's' }), { type: 'chargement/termine', source: 's', resultat: r });
    e = reduire(e, { type: 'scenario/choisi', id: 'fixture_restauration_0' });
    expect(selectScenarioActif(e)).toMatchObject({ vue: 'avant', valeur: 1 });
    expect(selectScenarioActif(e)!.troncons.map(t => t.properties.id)).toEqual(['fixture_candidats:0']);
    e = reduire(e, { type: 'scenario/vue', vue: 'apres' });
    expect(selectScenarioActif(e)).toMatchObject({ vue: 'apres', valeur: 1.09 });
    e = reduire(e, { type: 'scenario/vue', vue: 'avant' });
    expect(selectScenarioActif(e)).toMatchObject({ vue: 'avant', valeur: 1 });
    e = reduire(e, { type: 'scenario/choisi', id: null });
    expect(selectScenarioActif(e)).toBeNull();
    expect(reduire(e, { type: 'scenario/choisi', id: 'inconnu' })).toBe(e); // ID inconnu bloqué
    expect(JSON.stringify(r.paquet.scenarios)).toBe(gele);
    expect(Object.isFrozen(r.paquet.scenarios[1])).toBe(true);
  });
});
