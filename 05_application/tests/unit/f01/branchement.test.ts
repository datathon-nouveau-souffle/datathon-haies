// @vitest-environment node
/** F01 : câblage état ↔ carte vérifié avec une fausse CarteInteractive (sans Leaflet). */
import { describe, expect, it } from 'vitest';
import type { CarteInteractive } from '../../../src/core/contracts/ports';
import { chargerDans, creerMagasin } from '../../../src/core/state/magasin';
import { brancherCarte } from '../../../src/features/f01';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

function fausseCarte(): CarteInteractive & { appels: string[] } {
  const appels: string[] = [];
  return {
    appels,
    afficher: p => appels.push(`afficher:${p.troncons.length}`),
    filtrer: ids => appels.push(`filtrer:${ids === null ? 'tout' : [...ids].join(',')}`),
    selectionner: id => appels.push(`selectionner:${id}`),
    montrer: id => appels.push(`montrer:${id}`),
    cadrer: () => appels.push('cadrer'),
    cadrerInitial: () => appels.push('cadrerInitial'),
    surligner: () => appels.push('surligner'),
    activerCouche: () => undefined,
    redimensionner: () => undefined,
    liberer: () => appels.push('liberer'),
  };
}

async function prepare() {
  const m = creerMagasin();
  const carte = fausseCarte();
  const b = brancherCarte(carte, m);
  await chargerDans(m, baseFixture('valid/complet'), { lecteur: lecteurFichiers });
  carte.appels.length = 0;
  return { m, carte, b };
}

describe('F01 — branchement de la carte', () => {
  it('affiche le paquet une seule fois au chargement', async () => {
    const m = creerMagasin();
    const carte = fausseCarte();
    brancherCarte(carte, m);
    await chargerDans(m, baseFixture('valid/complet'), { lecteur: lecteurFichiers });
    expect(carte.appels.filter(a => a.startsWith('afficher'))).toEqual(['afficher:8']);
  });

  it('sélection depuis la liste : sélectionne ET rend visible', async () => {
    const { m, carte } = await prepare();
    m.envoyer({ type: 'objet/selectionne', id: 'fixture_haies:2' });
    expect(carte.appels).toEqual(['selectionner:fixture_haies:2', 'montrer:fixture_haies:2']);
  });

  it('clic sur la carte : même identifiant dans l’état, cadrage conservé (pas de montrer)', async () => {
    const { m, carte, b } = await prepare();
    b.clic('fixture_bois:1');
    expect(m.lire().objetId).toBe('fixture_bois:1');
    expect(carte.appels).toEqual(['selectionner:fixture_bois:1']);
  });

  it('fermer la fiche désélectionne sans recadrer', async () => {
    const { m, carte } = await prepare();
    m.envoyer({ type: 'objet/selectionne', id: 'fixture_haies:2' });
    carte.appels.length = 0;
    m.envoyer({ type: 'objet/selectionne', id: null });
    expect(carte.appels).toEqual(['selectionner:null']);
  });

  it('filtres : la carte reçoit exactement les IDs de la liste ; réinitialisation → tout', async () => {
    const { m, carte } = await prepare();
    m.envoyer({ type: 'filtres/modifies', filtres: { natures: ['CR'] } });
    expect(carte.appels).toEqual(['filtrer:fixture_haies:5']);
    m.envoyer({ type: 'filtres/reinitialises' });
    expect(carte.appels.at(-1)).toBe('filtrer:tout');
  });

  it('libération : désabonne et libère la carte', async () => {
    const { m, carte, b } = await prepare();
    b.liberer();
    m.envoyer({ type: 'objet/selectionne', id: 'fixture_haies:2' });
    expect(carte.appels).toEqual(['liberer']);
  });
});
