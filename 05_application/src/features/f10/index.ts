// F10 — Explication de la priorité (docs/mvp/features/F10.md, DECISION_D01).
// Gabarits déterministes : chaque phrase n’est produite que si les champs qu’elle cite sont renseignés,
// et porte la liste de ces champs (`refs`) avec leur valeur exacte. Aucune génération distante.
// `expliquer` est pur : la fiche l’affiche, l’export F19 (étape 16) réutilisera `texteExplication`.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Troncon } from '../../core/contracts/v0_2';
import { indexPriorites } from '../../core/data/priorites';
import { compte, nombre } from '../../shared/format/nombres';
import { el } from '../../shared/ui';
import { reseauAssocie } from '../f05';
import { RESERVE_PORTEE, RESERVE_ROBUSTESSE, RESERVE_ZERO, blocMethode } from '../f09';
import { entreesFonction } from '../f22';

export interface Reference {
  /** Chemin lisible du champ, ex. `priorites.json › valeurs[source_uid].paires_perdues`. */
  readonly champ: string;
  /** Valeur exacte, non arrondie. */
  readonly valeur: string;
}

export interface Phrase {
  readonly texte: string;
  readonly refs: readonly Reference[];
}

export type EtatExplication = 'positif' | 'nul' | 'non_calcule' | 'indisponible';

export interface Explication {
  readonly etat: EtatExplication;
  /** Titre court, lisible en démonstration. */
  readonly titre: string;
  readonly faits: readonly Phrase[];
  readonly reserves: readonly Phrase[];
}

const PRIO = (id: string, champ: string): string => `priorites.json › valeurs[${id}].${champ}`;

export function expliquer(p: PaquetDonnees, t: Troncon): Explication {
  const id = t.properties.id;
  const index = indexPriorites(p);
  const methode: Reference = { champ: 'DECISION_D01 / priorites.json › metric_id', valeur: index?.fichier.metric_id ?? 'absent' };
  const portee: Phrase = { texte: RESERVE_PORTEE, refs: [methode, { champ: 'priorites.json › millesime', valeur: String(index?.fichier.millesime ?? p.version.millesime) }] };
  if (!index) {
    const e = entreesFonction(p, 'F09');
    return { etat: 'indisponible', titre: 'Influence sur les liaisons entre bois : non disponible', faits: [{ texte: e.etat === 'disponibles' ? 'Priorités indisponibles.' : e.raison, refs: [{ champ: 'paquet.json › fichiers.priorites', valeur: p.extensions.priorites.etat }] }], reserves: [] };
  }
  const f = index.fichier;
  const v = index.parId.get(id);
  const R = f.reference_paires;
  const refR: Reference = { champ: 'priorites.json › reference_paires', valeur: String(R) };
  if (!v) {
    return {
      etat: 'non_calcule', titre: 'Influence sur les liaisons entre bois : non calculée',
      faits: [{ texte: 'Cette haie n’a pas de résultat dans le produit des priorités : rien n’est conclu sur son rôle.', refs: [{ champ: PRIO(id, '*'), valeur: 'absent' }] }],
      reserves: [portee],
    };
  }
  const refPP: Reference = { champ: PRIO(id, 'paires_perdues'), valeur: String(v.paires_perdues) };
  const refV: Reference = { champ: PRIO(id, 'valeur'), valeur: String(v.valeur) };
  const refRang: Reference = { champ: PRIO(id, 'rang'), valeur: String(v.rang) };
  if (v.valeur === null) {
    return {
      etat: 'non_calcule', titre: 'Influence sur les liaisons entre bois : non calculée',
      faits: [{ texte: 'Non calculée : aucune paire de bois n’est reliée dans la référence (dénominateur nul).', refs: [refV, refR] }],
      reserves: [portee],
    };
  }
  const faits: Phrase[] = [];
  const reserves: Phrase[] = [];
  const exAequo = v.rang === null ? 0 : (index.parRang.get(v.rang) ?? 1) - 1;
  const refExAequo: Reference = { champ: `priorites.json › nombre d’objets au rang ${v.rang}`, valeur: String(exAequo + 1) };
  if (v.paires_perdues > 0) {
    faits.push({ texte: `Si l’on retire cette haie dans le calcul (tous ses segments), ${compte(v.paires_perdues, 'paire')} de bois sur ${nombre(R, 0)} ${v.paires_perdues > 1 ? 'ne sont plus reliées' : 'n’est plus reliée'} par le réseau cartographié en ${f.millesime}, soit ${nombre(v.valeur, 1)} %.`, refs: [refPP, refR, refV, { champ: 'priorites.json › millesime', valeur: String(f.millesime) }] });
    faits.push({ texte: `Aucun autre chemin du réseau cartographié ne relie ${v.paires_perdues > 1 ? 'ces paires' : 'cette paire'} sans elle.`, refs: [refPP, methode] });
    if (v.rang !== null)
      faits.push({ texte: `Rang ${v.rang} sur ${index.niveaux} niveaux (rang dense) ; ${exAequo === 0 ? 'seule haie à ce niveau' : `${compte(exAequo, 'autre haie', 'autres haies')} au même niveau`}.`, refs: [refRang, refExAequo, { champ: 'priorites.json › rangs distincts', valeur: String(index.niveaux) }] });
  } else {
    faits.push({ texte: `Si l’on retire cette haie dans le calcul, aucune des ${nombre(R, 0)} paires de bois reliées en ${f.millesime} n’est séparée (0, calculé).`, refs: [refPP, refR, refV] });
    if (v.rang !== null)
      faits.push({ texte: `Dernier niveau du classement (rang ${v.rang}), partagé par ${compte(exAequo + 1, 'haie')}.`, refs: [refRang, refExAequo] });
    reserves.push({ texte: 'Le calcul ne distingue pas une haie doublée par un autre chemin d’une haie qui ne se trouve pas entre deux bois.', refs: [refPP, methode] });
    reserves.push({ texte: RESERVE_ZERO, refs: [refPP] });
  }
  const c = t.properties.composante_id;
  if (c !== null) {
    const r = reseauAssocie(p, c);
    faits.push({ texte: `Elle fait partie d’un réseau associé de ${compte(r.haies, 'haie')} et ${compte(r.bois, 'boisement')} en contact direct.`, refs: [{ champ: `troncons.geojson › ${id}.composante_id`, valeur: c }, { champ: `boisements.geojson › composante_id = ${c}`, valeur: String(r.bois) }] });
  }
  reserves.push(portee, { texte: RESERVE_ROBUSTESSE, refs: [{ champ: 'docs/mvp (décision D03)', valeur: 'ouverte' }] });
  return {
    etat: v.paires_perdues > 0 ? 'positif' : 'nul',
    titre: v.paires_perdues > 0 ? 'Pourquoi cette haie ressort' : 'Influence sur les liaisons entre bois : nulle dans ce calcul',
    faits,
    reserves,
  };
}

/** Texte brut identique à la fiche, pour l’export F19 (même ordre, mêmes phrases). */
export function texteExplication(x: Explication): readonly string[] {
  return [x.titre, ...x.faits.map(f => f.texte), ...x.reserves.map(r => `Réserve : ${r.texte}`)];
}

export function sectionExplication(p: PaquetDonnees, t: Troncon): HTMLElement {
  const x = expliquer(p, t);
  const index = indexPriorites(p);
  const refs = [...x.faits, ...x.reserves];
  const tableRefs = el('ol', { class: 'refs-explication' }, ...refs.map(ph =>
    el('li', {}, el('span', {}, ph.texte), el('ul', {}, ...ph.refs.map(r => el('li', { translate: 'no' }, `${r.champ} = ${r.valeur}`))))));
  return el('section', { class: `fiche-section explication explication-${x.etat}`, 'aria-label': x.titre },
    el('h3', {}, x.titre),
    el('ul', { class: 'faits-explication' }, ...x.faits.map(f => el('li', {}, f.texte))),
    x.reserves.length ? el('div', { class: 'reserves-explication' }, ...x.reserves.map(r => el('p', { class: 'aide' }, r.texte))) : null,
    el('details', {}, el('summary', {}, 'Données utilisées par chaque phrase'), tableRefs),
    index ? blocMethode(index) : null);
}
