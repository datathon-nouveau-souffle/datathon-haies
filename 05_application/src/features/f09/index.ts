import { perimetres } from '../../core/data/perimetres';
// F09 — Priorités de préservation (docs/mvp/features/F09.md, DECISION_D01).
// Affiche le produit `priorites` 1.0 validé : aucune valeur recalculée dans le navigateur, aucun
// classement présenté comme robuste (D03 ouverte), aucun simulateur public de retrait (F11 exclue).
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { ValeurPriorite } from '../../core/contracts/v0_3';
import { effetDe, indexPriorites, type IndexPriorites } from '../../core/data/priorites';
import { compte, nombre } from '../../shared/format/nombres';
import { bouton, el } from '../../shared/ui';
import { encadre } from '../../shared/ui/lecture';
import { entreesFonction } from '../f22';
import { etatStabilite } from '../../core/data/sensibilite';

export { effetDe, indexPriorites, type IndexPriorites };

/** Cellule de liste : « 280 paires (10,3 %) », « 0 (calculé) » ou null (affiché « non calculé »). */
export function celluleInfluence(index: IndexPriorites | null, id: string): string | null {
  const v = index?.parId.get(id);
  if (!v || v.valeur === null) return null;
  if (v.paires_perdues === 0) return '0 (calculé)';
  return `${compte(v.paires_perdues, 'paire')} (${nombre(v.valeur, 1)} %)`;
}

/** Nom court partout (« Haie 6621 ») ; l’identifiant complet reste dans l’infobulle, l’onglet Expert et les exports. */
export const libelleCourt = (id: string): string => {
  const i = id.lastIndexOf(':');
  return i >= 0 && i < id.length - 1 ? `Haie ${id.slice(i + 1)}` : id;
};

export interface Resume {
  readonly total: number;
  readonly positifs: number;
  readonly nuls: number;
  readonly nonCalcules: number;
  /** Les premiers résultats positifs, ordre producteur (paires décroissantes puis ID). */
  readonly premiers: readonly ValeurPriorite[];
}

/** Résumé d’un ensemble d’identifiants (pilote ou commune) ; pur. */
export function resumer(index: IndexPriorites, ids: readonly string[], n = 5): Resume {
  let positifs = 0;
  let nuls = 0;
  let nonCalcules = 0;
  const dedans = new Set(ids);
  for (const id of dedans) {
    const e = effetDe(index, id);
    if (e === 'positif') positifs++;
    else if (e === 'nul') nuls++;
    else nonCalcules++;
  }
  // `valeurs` est déjà dans l’ordre du producteur ; on le conserve sans retrier.
  const premiers = index.fichier.valeurs.filter(v => v.valeur !== null && v.paires_perdues > 0 && dedans.has(v.source_uid)).slice(0, n);
  return { total: dedans.size, positifs, nuls, nonCalcules, premiers };
}

export const RESERVE_ZERO = 'Un résultat nul ne signifie pas qu’une haie est sans intérêt écologique : abri, alimentation ou chemin plus court ne sont pas mesurés ici.';
export const RESERVE_ROBUSTESSE = 'Classement non qualifié de robuste : la sensibilité aux hypothèses (D03) n’est pas encore évaluée.';
export const RESERVE_SENSIBLE = 'Classement sensible aux raccords (D03 : critères non satisfaits à 1, 2 ou 5 m) : ne pas le présenter comme robuste.';
export const RESERVE_INDISPONIBLE = 'Classement non qualifié de robuste : le résultat de sensibilité (D03) n’a pas pu être chargé.';
export const RESERVE_STABLE = 'Classement stable selon D03 dans la plage testée (1, 2 et 5 m) : pas une robustesse écologique.';

/** Réserve de robustesse fondée sur le fichier de sensibilité chargé, jamais sur un état figé du projet. */
export function reserveRobustesse(p: PaquetDonnees): { texte: string; refs: { champ: string; valeur: string }[] } {
  const ext = p.extensions.sensibilite;
  if (ext.etat === 'erreur') return { texte: RESERVE_INDISPONIBLE, refs: [{ champ: 'sensibilite.json (D03)', valeur: 'non chargé' }] };
  if (ext.etat !== 'disponible' || p.fictif) return { texte: RESERVE_ROBUSTESSE, refs: [{ champ: 'sensibilite.json (D03)', valeur: p.fictif && ext.etat === 'disponible' ? 'fictif' : 'absent du paquet' }] };
  const etat = etatStabilite(ext.donnees);
  const texte = etat === 'sensible' ? RESERVE_SENSIBLE : etat === 'stable' ? RESERVE_STABLE : RESERVE_ROBUSTESSE;
  return { texte, refs: [{ champ: 'sensibilite.json › comparaison à 0 m, tolérances 1/2/5 m (critères D03)', valeur: etat }] };
}
export const RESERVE_PORTEE = 'Mesure structurelle du réseau cartographié en 2016 (contacts exacts) : ni déplacement d’espèces, ni état actuel du terrain.';

export interface ActionsPriorites {
  /** Trie la liste par influence et ne garde que les effets positifs. */
  readonly classer: () => void;
  readonly ouvrir: (id: string) => void;
  readonly mettreEnEvidence: (active: boolean) => void;
}

/** Méthode et paramètres, accessibles mais repliés (lisibilité en démonstration). */
export function blocMethode(index: IndexPriorites): HTMLElement {
  const f = index.fichier;
  const lignes: [string, string][] = [
    ['Métrique', `${f.metric_id} (influence structurelle, pas un dPC)`],
    ['Unité', `% des ${nombre(f.reference_paires, 0)} paires de bois reliées dans la référence`],
    ['Référence', `cliché ${f.millesime}, ${f.fictif ? 'données fictives' : 'données réelles'}`],
    ['Calcul', 'retrait interne de tous les segments d’une haie, puis recompte des paires de bois reliées ; rang dense, ex æquo au même rang'],
    ['Produit', 'priorites.json — 04_pipeline/priorite/reference/ (DECISION_D01)'],
    ['Empreinte des paramètres', f.parametres.parametres_hash],
  ];
  const dl = el('dl', { class: 'fiche-attributs' });
  for (const [t, d] of lignes) dl.append(el('dt', {}, t), el('dd', { translate: 'no' }, d));
  return el('details', { class: 'methode-priorites' }, el('summary', {}, 'Méthode et paramètres'), dl,
    el('p', { class: 'parametres-reseau' }, JSON.stringify(f.parametres)));
}

/**
 * Panneau « Haies qui relient des bois » : lecture simple d’abord, méthode repliée.
 * `ids` : objets du secteur courant (pilote ou commune) ; `ouvert`/`evidence` restaurent l’état visuel.
 */
export function panneauPriorites(p: PaquetDonnees, ids: readonly string[], portee: string, etat: { readonly ouvert: boolean; readonly evidence: boolean; readonly classe: boolean }, actions: ActionsPriorites): HTMLElement {
  const index = indexPriorites(p);
  const details = el('details', { class: 'priorites' }, el('summary', {}, 'Haies qui relient des bois'));
  details.open = etat.ouvert;
  if (!index) {
    const e = entreesFonction(p, 'F09');
    details.append(el('p', { class: 'aide' }, e.etat === 'disponibles' ? 'Priorités indisponibles.' : e.raison));
    return details;
  }
  const r = resumer(index, ids);
  const f = index.fichier;
  const evidence = el('input', { type: 'checkbox', 'aria-label': 'Mettre en évidence sur la carte les haies qui relient des bois' });
  evidence.checked = etat.evidence;
  evidence.addEventListener('change', () => actions.mettreEnEvidence(evidence.checked));
  const premiers = r.premiers.length
    ? el('ol', { class: 'liste-priorites' }, ...r.premiers.map(v =>
        el('li', {}, el('button', { type: 'button', class: 'lien-objet', 'data-id': v.source_uid, title: v.source_uid }, libelleCourt(v.source_uid)),
          el('span', { class: 'aide' }, ` — ${compte(v.paires_perdues, 'paire')} de bois (${nombre(v.valeur, 1)} %), rang ${v.rang}`))))
    : el('p', { class: 'aide' }, `Aucune haie de ce secteur ne sépare de paire de bois dans le calcul.`);
  premiers.addEventListener('click', ev => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button.lien-objet');
    if (b?.dataset['id']) actions.ouvrir(b.dataset['id']);
  });
  details.append(
    el('p', {}, `Pour chaque haie, le calcul la retire temporairement et compte les paires de bois qui ne sont plus reliées par le réseau cartographié en ${f.millesime}.`),
    el('p', { class: 'chiffres-priorites', role: 'status' },
      `${portee} : ${compte(r.positifs, 'haie')} en séparent au moins une, ${compte(r.nuls, 'haie')} aucune`,
      r.nonCalcules ? `, ${compte(r.nonCalcules, 'objet')} non calculé${r.nonCalcules > 1 ? 's' : ''}` : '',
      `. Référence : ${compte(f.reference_paires, 'paire')} de bois reliées.`),
    el('h3', {}, 'Celles qui en séparent le plus'),
    premiers,
    el('div', { class: 'rangee' }, bouton({ libelle: etat.classe ? 'Liste classée par influence' : 'Classer la liste par influence', presse: etat.classe, surClic: actions.classer })),
    el('label', {}, evidence, 'Mettre en évidence sur la carte'),
    el('p', { class: 'aide perimetre-calcul' }, perimetres(p).reseau),
    el('p', { class: 'aide' }, RESERVE_ZERO),
    el('p', { class: 'aide' }, reserveRobustesse(p).texte),
    blocMethode(index),
  );
  return details;
}

/** Mesure de la fiche et des listes : « 280 liaisons (10 %) », ou null (non calculé). Valeur du produit livré, arrondie à l’unité. */
export function liaisonsCoupees(index: IndexPriorites | null, id: string): { readonly paires: number; readonly pourcent: number; readonly reference: number } | null {
  const v = index?.parId.get(id);
  if (!index || !v || v.valeur === null) return null;
  return { paires: v.paires_perdues, pourcent: v.valeur, reference: index.fichier.reference_paires };
}

/** Précaution unique du Grand public : phrases courtes, même sens que la réserve de robustesse (D03). */
export function precautionClassement(p: PaquetDonnees): readonly string[] {
  const ext = p.extensions.sensibilite;
  const etat = ext.etat === 'disponible' && !p.fictif ? etatStabilite(ext.donnees) : 'inconnu';
  if (etat === 'sensible') return ['Ce classement change si l’on tolère de petits écarts entre haies sur la carte.', 'C’est une piste à vérifier sur place, pas un verdict.'];
  if (etat === 'stable') return ['Ce classement reste stable si l’on tolère de petits écarts entre haies.', 'À vérifier sur place, la carte date de 2016.'];
  return ['La solidité de ce classement n’est pas évaluée.', 'C’est une piste à vérifier sur place, pas un verdict.'];
}

/** Phrase commune (carte, fiche, Haies clés) : deux indicateurs, deux classements. */
export const MESURES_DIFFERENTES = 'Ce sont deux mesures différentes : leurs classements ne sont pas identiques.';

export interface ActionsClesPublic {
  readonly ouvrir: (id: string) => void;
  readonly montrer: (id: string) => void;
}

/** Haies clés, Grand public : ce que montre le classement, les 5 premières haies, une seule précaution. */
export function resumeClesPublic(p: PaquetDonnees, ids: readonly string[], actions: ActionsClesPublic): HTMLElement {
  const index = indexPriorites(p);
  if (!index) return encadre('Haies clés', el('p', {}, 'Ce jeu de données ne contient pas de classement des haies clés.'));
  const r = resumer(index, ids);
  const premieres = r.premiers.length
    ? el('ol', { class: 'liste-priorites' }, ...r.premiers.map(v =>
        el('li', {},
          el('button', { type: 'button', class: 'lien-objet', 'data-id': v.source_uid, title: v.source_uid }, libelleCourt(v.source_uid)),
          el('span', { class: 'aide' }, ` — ${compte(v.paires_perdues, 'liaison')} coupée${v.paires_perdues > 1 ? 's' : ''} (${nombre(v.valeur, 0)} %) `),
          bouton({ libelle: 'Montrer sur la carte', variante: 'discret', surClic: () => actions.montrer(v.source_uid) }))))
    : el('p', { class: 'aide' }, 'Aucune haie de ce secteur ne coupe de liaison entre bois.');
  premieres.addEventListener('click', ev => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button.lien-objet');
    if (b?.dataset['id']) actions.ouvrir(b.dataset['id']);
  });
  return encadre('Haies qui relient des bois',
    el('p', {}, 'Ces haies relient des bois : leur disparition couperait des liaisons.'),
    el('p', { class: 'chiffres-priorites', role: 'status' }, `${compte(r.positifs, 'haie')} sur ${nombre(r.total, 0)} coupent au moins une liaison.`),
    el('h4', {}, 'Les 5 premières'),
    premieres,
    el('p', {}, MESURES_DIFFERENTES),
    el('p', { class: 'aide precaution' }, ...precautionClassement(p).map((t, i) => (i ? ` ${t}` : t))));
}

/** Cellule de liste (Grand public) : « 280 liaisons (10 %) », « Aucune » ou null (« non calculé »). */
export function celluleLiaisons(index: IndexPriorites | null, id: string): string | null {
  const l = liaisonsCoupees(index, id);
  if (!l) return null;
  return l.paires === 0 ? 'Aucune' : `${compte(l.paires, 'liaison')} (${nombre(l.pourcent, 0)} %)`;
}
