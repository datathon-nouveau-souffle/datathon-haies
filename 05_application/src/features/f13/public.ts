// Restaurer, Grand public : une carte par haie ancienne à rétablir, sans code interne.
// Valeurs précalculées lues telles quelles (gain = paires de bois nouvellement reliées) ; rien n’est recalculé ici.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { ScenarioAffichable } from '../../core/contracts/restaurations';
import { compte, longueur } from '../../shared/format/nombres';
import { bouton, el } from '../../shared/ui';
import { encadre } from '../../shared/ui/lecture';
import { resumerCandidats } from '../f12';
import { ficheTerrain } from '../f12/fiche-terrain';
import { scenariosRestauration } from './index';

export interface ActionsRestaurationPublique {
  /** Affiche le scénario sur la carte et cadre dessus. */
  readonly montrer: (id: string) => void;
  readonly ajouterSelection: (id: string) => void;
}

/** Gain en liaisons entre bois : valeur du candidat, sinon différence avant/après du scénario. */
export function gainLiaisons(s: ScenarioAffichable): number | null {
  if (s.candidat?.gain_paires != null) return s.candidat.gain_paires;
  return s.indicateur_avant !== null && s.indicateur_apres !== null ? s.indicateur_apres - s.indicateur_avant : null;
}

/** « Haie de 1947 · 240 m · rétablirait 20 liaisons entre bois » (valeurs du produit livré). */
export function titreCarteRestauration(s: ScenarioAffichable): string {
  const g = gainLiaisons(s);
  return [
    s.candidat ? `Haie de ${s.candidat.source_annee}` : 'Haie ajoutée',
    longueur(s.longueur_m) ?? 'longueur non calculée',
    g === null ? 'gain non calculé' : `rétablirait ${compte(g, 'liaison')} entre bois`,
  ].join(' · ');
}

export function restaurationPublique(p: PaquetDonnees, actifId: string | null, dansSelection: readonly string[], actions: ActionsRestaurationPublique): HTMLElement {
  const scenarios = [...scenariosRestauration(p)].sort((a, b) => (gainLiaisons(b) ?? -1) - (gainLiaisons(a) ?? -1) || a.id.localeCompare(b.id));
  const ext = p.extensions.candidats;
  const aExaminer = ext.etat === 'disponible' ? resumerCandidats(ext.donnees).candidats : null;
  if (!scenarios.length) return encadre('Haies anciennes à rétablir', el('p', {}, 'Aucune restauration simulée dans ce jeu de données.'));
  const cartes = scenarios.map(s => {
    const actif = s.id === actifId;
    const choisi = dansSelection.includes(s.id);
    return el('li', { class: 'carte-restauration', 'aria-current': actif ? 'true' : undefined },
      el('p', { class: 'lecture-resultat' }, titreCarteRestauration(s)),
      el('div', { class: 'rangee' },
        bouton({ libelle: 'Montrer sur la carte', presse: actif, surClic: () => actions.montrer(s.id) }),
        bouton({ libelle: choisi ? 'Dans ma sélection' : 'Ajouter à ma sélection', variante: 'discret', presse: choisi, surClic: () => { if (!choisi) actions.ajouterSelection(s.id); } })),
      ext.etat === 'disponible' && s.candidat ? ficheTerrain(p, ext.donnees, s.candidat, true) : null);
  });
  return encadre('Haies anciennes à rétablir',
    el('p', {}, 'Haies présentes sur les cartes anciennes, absentes en 2016.'),
    el('p', { role: 'status' }, aExaminer === null ? `${compte(scenarios.length, 'haie')} rétabliraient des liaisons entre bois.`
      : `${compte(aExaminer, 'tracé ancien', 'tracés anciens')} sont à examiner. ${scenarios.length} rétabliraient des liaisons entre bois.`),
    el('h4', {}, 'Haies à rétablir (simulation)'),
    el('ol', { class: 'liste-restauration' }, ...cartes),
    el('p', { class: 'aide precaution' }, 'Un tracé ancien est un indice à vérifier sur le terrain, pas une disparition prouvée.'));
}

/** Étiquette courte d’un scénario pour les menus : « Haie de 1947 · 240 m · +20 liaisons ». */
export function etiquetteScenario(s: ScenarioAffichable): string {
  const g = gainLiaisons(s);
  return [s.candidat ? `Haie de ${s.candidat.source_annee}` : 'Haie ajoutée', longueur(s.longueur_m) ?? 'longueur non calculée', g === null ? 'gain non calculé' : `+${compte(g, 'liaison')}`].join(' · ');
}
