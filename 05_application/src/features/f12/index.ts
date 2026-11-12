// F12 — Liaisons candidates à restaurer (docs/mvp/features/F12.md, DECISION_D02 complément).
// Affiche le produit descriptif `candidats` 1.0 : aucune disparition prouvée, aucun calcul dans le
// navigateur, aucun regroupement inventé. Un tracé ancien n'est pas une parcelle disponible.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Candidat, FichierCandidats, StatutCandidat } from '../../core/contracts/v0_3';
import { compte, longueur, nombre } from '../../shared/format/nombres';
import { el } from '../../shared/ui';
import { entreesFonction } from '../f22';

export const LIBELLE_STATUT: Record<StatutCandidat, string> = {
  candidat: 'À examiner',
  indetermine: 'Indéterminé',
  exclu: 'Maintenue (exclue)',
};

export interface ResumeCandidats {
  readonly candidats: number;
  readonly indetermines: number;
  readonly exclus: number;
  readonly parAnnee: ReadonlyMap<number, number>;
  readonly gainsCalcules: number;
}

export function resumerCandidats(f: FichierCandidats): ResumeCandidats {
  const parAnnee = new Map<number, number>();
  let candidats = 0;
  let indetermines = 0;
  let exclus = 0;
  let gainsCalcules = 0;
  for (const c of f.candidats) {
    if (c.statut === 'candidat') {
      candidats++;
      parAnnee.set(c.source_annee, (parAnnee.get(c.source_annee) ?? 0) + 1);
      if (c.gain_paires !== null) gainsCalcules++;
    } else if (c.statut === 'indetermine') indetermines++;
    else exclus++;
  }
  if (f.bilan) exclus = f.bilan.reduce((n, b) => n + b.statuts.exclu, 0);
  return { candidats, indetermines, exclus, parAnnee, gainsCalcules };
}

/** Couverture en % ou « non mesurée » (indéterminé) ; jamais 0 par substitution. */
export const couvertureTexte = (c: Candidat): string =>
  c.couverture === null ? 'couverture non mesurée' : `${nombre(100 * c.couverture, 0)} % du tracé couvert dans la référence`;

/** Gain structurel D01 du rétablissement isolé, ou « non calculé » (produit par le pipeline sur le socle). */
export const gainTexte = (c: Candidat): string =>
  c.gain_paires === null ? 'gain non calculé' : `gain : ${compte(c.gain_paires, 'liaison')} entre bois`;

export const RESERVE_PARCELLE = 'Un tracé ancien est une piste à vérifier sur place : ni une disparition prouvée, ni une parcelle disponible, ni une recommandation de plantation.';
export const RESERVE_ACTUEL = 'La carte de 2016 ne décrit pas forcément le terrain actuel.';

export interface ActionsCandidats {
  /** Dessine (ou retire) les liaisons candidates sur la carte. */
  readonly mettreEnEvidence: (actif: boolean) => void;
  /** Cadre la carte sur une liaison (traçé entier, non tronqué). */
  readonly montrer: (id: string) => void;
}


/**
 * Panneau « Liaisons candidates à restaurer » : lecture simple d'abord, méthode et cas écartés repliés.
 * Consomme l'extension `candidats` validée ; ne recalcule rien.
 */
export function panneauCandidats(p: PaquetDonnees, etat: { readonly ouvert: boolean; readonly evidence: boolean }, actions: ActionsCandidats): HTMLElement {
  const details = el('details', { class: 'candidats' }, el('summary', {}, 'Haies anciennes à examiner'));
  details.open = etat.ouvert;
  const ext = p.extensions.candidats;
  if (ext.etat !== 'disponible') {
    const e = entreesFonction(p, 'F12');
    details.append(el('p', { class: 'aide' }, e.etat === 'disponibles' ? 'Liaisons candidates indisponibles.' : e.raison));
    return details;
  }
  const f = ext.donnees;
  const r = resumerCandidats(f);
  const retenus = f.candidats.filter(c => c.statut === 'candidat' && (c.gain_paires === null || c.gain_paires > 0)).sort((a,b) => (b.gain_paires ?? -1) - (a.gain_paires ?? -1) || a.id.localeCompare(b.id));
  const evidence = el('input', { type: 'checkbox', 'aria-label': 'Mettre en évidence les liaisons candidates sur la carte' });
  evidence.checked = etat.evidence;
  evidence.addEventListener('change', () => actions.mettreEnEvidence(evidence.checked));
  const parAnnee = [...r.parAnnee.entries()].sort((a, b) => a[0] - b[0]).map(([a, n]) => `${nombre(n, 0)} de ${a}`).join(', ');
  const enfants: (Node | null)[] = [
    el('p', {}, `Haies des cartes de ${f.parametres.source_annees.join(' et ')} dont moins de ${nombre(100 * f.parametres.seuil_couverture, 0)} % se retrouve sur la carte de ${f.millesime_reference} (à ${longueur(f.parametres.tolerance_m)} près).`),
    el('p', { class: 'chiffres-candidats', role: 'status' },
      `${compte(r.candidats, 'tracé')} à examiner${parAnnee ? ` (${parAnnee})` : ''}, plus ${compte(r.indetermines, 'cas', 'cas')} incertain${r.indetermines > 1 ? 's' : ''}. ${retenus.length} rétabliraient une liaison entre bois : ce sont les scénarios ci-dessous.`,
      r.candidats > 0 && r.gainsCalcules === 0 ? ' Liaisons rétablies non calculées pour ce jeu.' : ''),
    el('label', {}, evidence, 'Afficher tous les tracés sur la carte'),
    el('p', { class: 'aide' }, RESERVE_PARCELLE),
    el('p', { class: 'aide' }, 'Un même lieu peut apparaître en 1947 et en 2010 : ce ne sont pas autant de projets distincts.'),
    blocMethodeCandidats(f),
  ];
  details.append(...enfants.filter((n): n is Node => n !== null));
  return details;
}


export function blocMethodeCandidats(f: FichierCandidats): HTMLElement {
  const dl = el('dl', { class: 'fiche-attributs' });
  const lignes: [string, string][] = [
    ['Comparaison', 'Chaque haie ancienne est comparée seule aux haies de 2016 ; aucune correspondance une à une.'],
    ['Écart toléré', longueur(f.parametres.tolerance_m) ?? '—'],
    ['Seuil', `retenue si moins de ${nombre(100 * f.parametres.seuil_couverture, 0)} % du tracé se retrouve en ${f.millesime_reference}`],
    ['Cartes comparées', `${f.parametres.source_annees.join(', ')} → ${f.millesime_reference}`],
  ];
  for (const [t, d] of lignes) dl.append(el('dt', {}, t), el('dd', { translate: 'no' }, d));
  return el('details', { class: 'methode-candidats' }, el('summary', {}, 'Méthode'), dl,
    el('p', { class: 'aide' }, 'Réglages exploratoires : leur précision n’est pas démontrée.'));
}
