import type { PaquetDonnees } from '../../core/contracts/modele';
import type { VarianteSensibilite } from '../../core/contracts/sensibilite';
import { etatStabilite } from '../../core/data/sensibilite';
import { entreesFonction } from '../f22';
import { el, tableau } from '../../shared/ui';
import { nombre } from '../../shared/format/nombres';

const n = (v: number | null, dec = 0): string => nombre(v, dec) ?? 'non calculé';

/** Lecture du même résultat sous plusieurs tolérances, indépendante des filtres de carte/liste. */
export function panneauSensibilite(p: PaquetDonnees, _ouvrir: (id: string) => void): HTMLElement {
  const panneau = el('details', { class: 'sensibilite' }, el('summary', {}, 'Le classement est-il fiable ?'));
  const ext = p.extensions.sensibilite;
  if (ext.etat !== 'disponible') {
    panneau.append(el('p', { class: 'aide' }, entreesFonction(p, 'F17').etat === 'en_erreur'
      ? 'Sensibilité indisponible : fichier refusé ou non chargé. La carte reste consultable.'
      : 'Stabilité non évaluée pour ce jeu de données.'),
    el('p', { class: 'aide' }, 'Ni la distance de déplacement des espèces, ni la taille des bois ne sont testées.'));
    return panneau;
  }
  const f = ext.donnees;
  const ordre = [...f.variantes].sort((a, b) => a.tolerance_m - b.tolerance_m);
  const etat = etatStabilite(f);
  const statut = p.fictif ? 'Stabilité non évaluée : exemple fictif.'
    : etat === 'stable' ? 'Classement stable quand on tolère de petits écarts (1, 2 et 5 m).'
      : etat === 'sensible' ? 'Classement fragile : il change quand on tolère de petits écarts entre haies.' : 'Stabilité non évaluée : résultats incomplets.';
  panneau.append(el('p', { class: 'etat-sensibilite', role: 'status' }, statut));
  if (p.fictif) panneau.append(el('p', { class: 'aide' }, 'Données fictives : les valeurs illustrent seulement l’écran.'));
  // Lecture simplifiée : part des haies de tête communes avec 0 m, et accord des classements (−1 à 1).
  panneau.append(el('p', {}, 'On refait le calcul en tolérant de petits écarts entre haies (1 à 10 m). Si le classement change beaucoup, il faut le lire avec prudence.'),
    tableau('Résultat selon l’écart toléré', [
      { titre: 'Écart toléré', valeur: (v: VarianteSensibilite) => `${v.tolerance_m} m${v.tolerance_m === 0 ? ' (référence)' : ''}`, entete: true },
      { titre: 'Liaisons entre bois', valeur: v => n(v.reference_paires) },
      { titre: 'Haies de tête communes avec 0 m', valeur: v => v.comparaison.jaccard === null ? 'non calculé' : `${n(100 * v.comparaison.jaccard)} %` },
      { titre: 'Accord des classements (1 = identique)', valeur: v => n(v.comparaison.spearman, 2) },
    ], ordre),
    el('p', { class: 'aide' }, 'Seuil retenu avant calcul : au moins 80 % de haies de tête communes et un accord d’au moins 0,90, à 1, 2 et 5 m. Le test à 10 m est indicatif.'),
    el('p', { class: 'aide' }, 'Ni la distance de déplacement des espèces, ni la taille des bois ne sont testées.'));
  // Détail haie par haie retiré de l’écran (MVP) : les valeurs restent dans le fichier de sensibilité et l’export.
  // Les tableaux larges restent parcourables au clavier dans le panneau mobile.
  panneau.querySelectorAll<HTMLElement>('.tableau-conteneur').forEach(c => {
    c.tabIndex = 0; c.setAttribute('role', 'region');
    c.setAttribute('aria-label', c.querySelector('caption')?.textContent ?? 'Tableau de sensibilité');
  });
  return panneau;
}
