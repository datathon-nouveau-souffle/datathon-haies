// F01 — Carte interactive du pilote (docs/mvp/features/F01.md).
// Relie l’état partagé à une CarteInteractive (MapPort). Ne connaît pas Leaflet :
// l’adaptateur est injecté, ce qui permet de tester ce câblage avec une fausse carte.
import type { CarteInteractive } from '../../core/contracts/ports';
import type { EtatApplication } from '../../core/state/etat';
import type { Magasin } from '../../core/state/magasin';
import { selectFiltresActifs, selectIdsFiltres, selectPaquet } from '../../core/state/selecteurs';

export interface OptionsBranchement {
  /** Appelé après un clic sur la carte (ex. : afficher la fiche sur mobile). */
  readonly apresClic?: (id: string) => void;
}

/**
 * Synchronise carte ↔ état : paquet affiché, objet sélectionné, filtres (mêmes IDs que la liste).
 * Un clic sur la carte envoie `objet/selectionne` ; la carte ne bouge pas (cadrage conservé).
 * Une sélection venue de la liste rend l’objet visible sans changer le zoom s’il l’est déjà.
 */
export function brancherCarte(carte: CarteInteractive, magasin: Magasin, options: OptionsBranchement = {}): { clic: (id: string) => void; liberer: () => void } {
  let origineCarte = false;
  const appliquer = (e: EtatApplication, avant: EtatApplication | null): void => {
    const p = selectPaquet(e);
    if (!p) return;
    const nouveauPaquet = !avant || selectPaquet(avant) !== p;
    if (nouveauPaquet) carte.afficher(p, avant !== null);
    if (nouveauPaquet || e.filtres !== avant?.filtres || e.secteur !== avant?.secteur) carte.filtrer(selectFiltresActifs(e) ? new Set(selectIdsFiltres(e)) : null);
    if (nouveauPaquet || e.objetId !== avant?.objetId) {
      carte.selectionner(e.objetId);
      if (e.objetId !== null && !origineCarte) carte.montrer(e.objetId);
    }
    origineCarte = false;
  };
  const clic = (id: string): void => {
    origineCarte = true;
    magasin.envoyer({ type: 'objet/selectionne', id });
    origineCarte = false;
    options.apresClic?.(id);
  };
  appliquer(magasin.lire(), null);
  const desabonner = magasin.abonner(appliquer);
  return {
    clic,
    liberer: () => {
      desabonner();
      carte.liberer();
    },
  };
}
