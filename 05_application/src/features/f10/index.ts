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
import { RESERVE_PORTEE, RESERVE_ZERO, reserveRobustesse } from '../f09';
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
    return { etat: 'indisponible', titre: 'Liaisons coupées : non disponible', faits: [{ texte: e.etat === 'disponibles' ? 'Priorités indisponibles.' : e.raison, refs: [{ champ: 'paquet.json › fichiers.priorites', valeur: p.extensions.priorites.etat }] }], reserves: [] };
  }
  const f = index.fichier;
  const v = index.parId.get(id);
  const R = f.reference_paires;
  const refR: Reference = { champ: 'priorites.json › reference_paires', valeur: String(R) };
  if (!v) {
    return {
      etat: 'non_calcule', titre: 'Liaisons coupées : non calculé',
      faits: [{ texte: 'Pas de résultat pour cette haie : rien n’est conclu sur son rôle.', refs: [{ champ: PRIO(id, '*'), valeur: 'absent' }] }],
      reserves: [portee],
    };
  }
  const refPP: Reference = { champ: PRIO(id, 'paires_perdues'), valeur: String(v.paires_perdues) };
  const refV: Reference = { champ: PRIO(id, 'valeur'), valeur: String(v.valeur) };
  const refRang: Reference = { champ: PRIO(id, 'rang'), valeur: String(v.rang) };
  if (v.valeur === null) {
    return {
      etat: 'non_calcule', titre: 'Liaisons coupées : non calculé',
      faits: [{ texte: 'Non calculé : aucune liaison entre bois dans la zone.', refs: [refV, refR] }],
      reserves: [portee],
    };
  }
  const faits: Phrase[] = [];
  const reserves: Phrase[] = [];
  const exAequo = v.rang === null ? 0 : (index.parRang.get(v.rang) ?? 1) - 1;
  const refExAequo: Reference = { champ: `priorites.json › nombre d’objets au rang ${v.rang}`, valeur: String(exAequo + 1) };
  if (v.paires_perdues > 0) {
    faits.push({ texte: `Sans cette haie, ${compte(v.paires_perdues, 'liaison')} entre bois sur ${nombre(R, 0)} ${v.paires_perdues > 1 ? 'sont coupées' : 'est coupée'} (carte de ${f.millesime}), soit ${nombre(v.valeur, 1)} %.`, refs: [refPP, refR, refV, { champ: 'priorites.json › millesime', valeur: String(f.millesime) }] });
    faits.push({ texte: `Aucun autre chemin de haies ne ${v.paires_perdues > 1 ? 'les remplace' : 'la remplace'}.`, refs: [refPP, methode] });
    if (v.rang !== null)
      faits.push({ texte: `Rang ${v.rang} sur ${index.niveaux} ; ${exAequo === 0 ? 'seule haie à ce rang' : `${compte(exAequo, 'autre haie', 'autres haies')} au même rang`}.`, refs: [refRang, refExAequo, { champ: 'priorites.json › rangs distincts', valeur: String(index.niveaux) }] });
  } else {
    faits.push({ texte: `Sans cette haie, aucune des ${nombre(R, 0)} liaisons entre bois n’est coupée (carte de ${f.millesime}).`, refs: [refPP, refR, refV] });
    if (v.rang !== null)
      faits.push({ texte: `Dernier rang du classement (${v.rang}), partagé par ${compte(exAequo + 1, 'haie')}.`, refs: [refRang, refExAequo] });
    reserves.push({ texte: 'Le calcul ne distingue pas une haie doublée par un autre chemin d’une haie isolée.', refs: [refPP, methode] });
    reserves.push({ texte: RESERVE_ZERO, refs: [refPP] });
  }
  const c = t.properties.composante_id;
  if (c !== null) {
    const r = reseauAssocie(p, c);
    faits.push({ texte: `Elle touche, de proche en proche, ${compte(r.haies, 'haie')} et ${compte(r.bois, 'bois', 'bois')}.`, refs: [{ champ: `troncons.geojson › ${id}.composante_id`, valeur: c }, { champ: `boisements.geojson › composante_id = ${c}`, valeur: String(r.bois) }] });
  }
  reserves.push(portee, reserveRobustesse(p));
  return {
    etat: v.paires_perdues > 0 ? 'positif' : 'nul',
    titre: v.paires_perdues > 0 ? 'Pourquoi cette haie ressort' : 'Aucune liaison entre bois coupée',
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
  return el('section', { class: `fiche-section explication explication-${x.etat}`, 'aria-label': x.titre },
    el('h3', {}, x.titre),
    el('ul', { class: 'faits-explication' }, ...x.faits.map(f => el('li', {}, f.texte))),
    x.reserves.length ? el('div', { class: 'reserves-explication' }, ...x.reserves.map(r => el('p', { class: 'aide' }, r.texte))) : null);
}
