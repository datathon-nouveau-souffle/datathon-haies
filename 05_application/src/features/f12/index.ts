import { perimetres } from '../../core/data/perimetres';
// F12 — Liaisons candidates à restaurer (docs/mvp/features/F12.md, DECISION_D02 complément).
// Affiche le produit descriptif `candidats` 1.0 : aucune disparition prouvée, aucun calcul dans le
// navigateur, aucun regroupement inventé. Un tracé ancien n'est pas une parcelle disponible.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Candidat, FichierCandidats, StatutCandidat } from '../../core/contracts/v0_3';
import { compte, longueur, nombre } from '../../shared/format/nombres';
import { bouton, el } from '../../shared/ui';
import { ficheTerrain } from './fiche-terrain';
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
  c.gain_paires === null ? 'gain non calculé' : `gain : ${compte(c.gain_paires, 'paire')} de bois reliée${c.gain_paires > 1 ? 's' : ''}`;

export const RESERVE_PARCELLE = 'Un tracé ancien n’est pas une parcelle disponible : un indice cartographique à examiner sur le terrain, pas une disparition prouvée ni une recommandation de plantation.';
export const RESERVE_ACTUEL = 'La référence est le cliché 2016, qui ne décrit pas le terrain actuel.';

export interface ActionsCandidats {
  /** Dessine (ou retire) les liaisons candidates sur la carte. */
  readonly mettreEnEvidence: (actif: boolean) => void;
  /** Cadre la carte sur une liaison (traçé entier, non tronqué). */
  readonly montrer: (id: string) => void;
}

const ligneCandidat = (p: PaquetDonnees, f: FichierCandidats, c: Candidat, actions: ActionsCandidats): HTMLElement => {
  const details = el('details', { class: `candidat candidat-${c.statut}` },
    el('summary', {}, `${LIBELLE_STATUT[c.statut]} — ${longueur(c.longueur_m)} (source ${c.source_annee})`));
  const dl = el('dl', { class: 'fiche-attributs' });
  const lignes: [string, string][] = [
    ['Statut', LIBELLE_STATUT[c.statut]],
    ['Tracé source', `${c.source_uid} (cliché ${c.source_annee})`],
    ['Longueur', longueur(c.longueur_m) ?? '—'],
    ['Couverture', c.couverture === null ? 'non mesurée' : `${nombre(100 * c.couverture, 0)} %`],
    ['Gain structurel (D01)', c.gain_paires === null ? 'non calculé' : `${compte(c.gain_paires, 'paire')} de bois`],
  ];
  if (c.raison !== null) lignes.push(['Raison', c.raison]);
  for (const [t, d] of lignes) dl.append(el('dt', {}, t), el('dd', { translate: 'no' }, d));
  details.append(dl, el('div', { class: 'rangee' }, bouton({ libelle: 'Montrer sur la carte', variante: 'discret', surClic: () => actions.montrer(c.id) })));
  if (c.statut !== 'exclu') details.append(ficheTerrain(p, f, c));
  return details;
};

/**
 * Panneau « Liaisons candidates à restaurer » : lecture simple d'abord, méthode et cas écartés repliés.
 * Consomme l'extension `candidats` validée ; ne recalcule rien.
 */
export function panneauCandidats(p: PaquetDonnees, etat: { readonly ouvert: boolean; readonly evidence: boolean }, actions: ActionsCandidats): HTMLElement {
  const details = el('details', { class: 'candidats' }, el('summary', {}, 'Liaisons candidates à restaurer'));
  details.open = etat.ouvert;
  const ext = p.extensions.candidats;
  if (ext.etat !== 'disponible') {
    const e = entreesFonction(p, 'F12');
    details.append(el('p', { class: 'aide' }, e.etat === 'disponibles' ? 'Liaisons candidates indisponibles.' : e.raison));
    return details;
  }
  const f = ext.donnees;
  const r = resumerCandidats(f);
  const retenus = f.candidats.filter(c => c.statut === 'candidat').sort((a,b) => (b.gain_paires ?? -1) - (a.gain_paires ?? -1) || a.id.localeCompare(b.id));
  const ecartes = f.candidats.filter(c => c.statut !== 'candidat');
  const evidence = el('input', { type: 'checkbox', 'aria-label': 'Mettre en évidence les liaisons candidates sur la carte' });
  evidence.checked = etat.evidence;
  evidence.addEventListener('change', () => actions.mettreEnEvidence(evidence.checked));
  const parAnnee = [...r.parAnnee.entries()].sort((a, b) => a[0] - b[0]).map(([a, n]) => `${compte(n, 'liaison')} depuis ${a}`).join(', ');
  const enfants: (Node | null)[] = [
    el('p', {}, `Tracés d’anciens clichés (${f.parametres.source_annees.join(', ')}) dont moins de ${nombre(100 * f.parametres.seuil_couverture, 0)} % du linéaire est couvert par le réseau ${f.millesime_reference} (à ${longueur(f.parametres.tolerance_m)} près) : des liaisons à examiner, pas des disparitions prouvées.`),
    el('p', { class: 'chiffres-candidats', role: 'status' },
      `${compte(r.candidats, 'liaison')} à examiner${parAnnee ? ` (${parAnnee})` : ''} ; ${compte(r.indetermines, 'cas', 'cas')} indéterminé${r.indetermines > 1 ? 's' : ''}, ${compte(r.exclus, 'tracé')} maintenu${r.exclus > 1 ? 's' : ''} écarté${r.exclus > 1 ? 's' : ''}.`,
      r.candidats > 0 && r.gainsCalcules === 0 ? ' Gains structurels non calculés dans ce paquet.' : ''),
    retenus.length ? listeProgressive(p, f, retenus, actions, 'liste-candidats')
      : el('p', { class: 'aide' }, 'Aucune liaison candidate retenue dans ce produit.'),
    el('label', {}, evidence, 'Mettre en évidence sur la carte'),
    el('p', { class: 'aide' }, 'Chaque objet historique est examiné séparément. Un même lieu peut apparaître dans plusieurs années : les effectifs ne comptent pas des projets de travaux distincts.'),
    el('p', { class: 'aide' }, RESERVE_PARCELLE),
    el('p', { class: 'aide' }, RESERVE_ACTUEL),
    el('p', { class: 'aide perimetre-calcul' }, perimetres(p).reseau),
    ecartes.length ? el('details', { class: 'candidats-ecartes' }, el('summary', {}, `Cas indéterminés et tracés maintenus (${ecartes.length})`), listeProgressive(p, f, ecartes, actions, 'liste-ecartes')) : null,
    blocMethodeCandidats(f),
  ];
  details.append(...enfants.filter((n): n is Node => n !== null));
  return details;
}

/** Lecture progressive : évite plusieurs milliers de fiches dans le document. */
function listeProgressive(p: PaquetDonnees, f: FichierCandidats, liste: readonly Candidat[], actions: ActionsCandidats, classe: string): HTMLElement {
  const zone = el('div', { class: classe });
  const choix = el('select', { 'aria-label': `Année source — ${classe}` }, el('option', { value: '' }, 'Toutes les années'),
    ...[...new Set(liste.map(c => c.source_annee))].sort().map(a => el('option', { value: String(a) }, String(a))));
  let limite = 50;
  const contenu = el('div');
  const rendre = (): void => {
    const filtres = liste.filter(c => !choix.value || String(c.source_annee) === choix.value);
    contenu.replaceChildren(el('p', { role: 'status' }, `${Math.min(limite, filtres.length)} / ${filtres.length} tracés affichés`),
      ...filtres.slice(0, limite).map(c => ligneCandidat(p, f, c, actions)));
    if (limite < filtres.length) contenu.append(bouton({ libelle: 'Afficher 50 tracés de plus', variante: 'discret', surClic: () => { limite += 50; rendre(); } }));
  };
  choix.addEventListener('change', () => { limite = 50; rendre(); });
  zone.append(choix, contenu); rendre(); return zone;
}

export function blocMethodeCandidats(f: FichierCandidats): HTMLElement {
  const dl = el('dl', { class: 'fiche-attributs' });
  const lignes: [string, string][] = [
    ['Méthode', 'couverture par objet (DECISION_D02, complément) — pas d’appariement 1-à-1'],
    ['Tolérance', `${longueur(f.parametres.tolerance_m)} (EPSG:2154)`],
    ['Seuil de couverture', `candidate si moins de ${nombre(100 * f.parametres.seuil_couverture, 0)} % du tracé couvert`],
    ['Clichés comparés', `${f.parametres.source_annees.join(', ')} → ${f.millesime_reference}`],
    ['Empreinte des paramètres', f.parametres.parametres_hash],
  ];
  for (const [t, d] of lignes) dl.append(el('dt', {}, t), el('dd', { translate: 'no' }, d));
  return el('details', { class: 'methode-candidats' }, el('summary', {}, 'Méthode et paramètres'), dl,
    el('p', { class: 'aide' }, 'Couverture calculée sur le socle EPSG:2154. Paramètres D02 exploratoires, sans précision de source démontrée. Les tracés maintenus peuvent être omis de la liste mais sont comptés au bilan. Aucune liaison n’est fusionnée automatiquement.'),
    el('p', { class: 'parametres-reseau' }, JSON.stringify(f.parametres)));
}
