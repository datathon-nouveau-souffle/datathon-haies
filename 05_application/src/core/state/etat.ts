/**
 * État partagé unique : carte, liste, fiche et export lisent les mêmes sélections et filtres.
 * Données sérialisables uniquement : aucune instance Leaflet, aucun nœud DOM.
 */
import type { ResultatChargement } from '../contracts/modele';
import type { EtatTroncon, Nature } from '../contracts/v0_2';

export type EtatChargement =
  | { readonly etat: 'inactif' }
  | { readonly etat: 'en_cours'; readonly source: string }
  | ({ readonly source: string } & ResultatChargement);

export interface Filtres {
  /** Vide = toutes les natures. */
  readonly natures: readonly Nature[];
  /** Vide = tous les états. */
  readonly etats: readonly EtatTroncon[];
  readonly composanteId: string | null;
  /** Recherche par identifiant (sous-chaîne, insensible à la casse). */
  readonly texte: string;
  readonly longueurMin: number|null;
  readonly longueurMax: number|null;
  /** A2 : plage de paires de bois séparées (bornes incluses) ; une plage active exclut les « non calculé ». */
  readonly influenceMin: number|null;
  readonly influenceMax: number|null;
  readonly tri: 'catalogue'|'identifiant'|'longueur-croissante'|'longueur-decroissante'|'influence-decroissante';
  /** Effet structurel D01 (F09) : `tous` sans filtre ; `non_calcule` = absent du produit ou valeur null. */
  readonly effet: 'tous'|'positif'|'nul'|'non_calcule';
}

export type VueScenario = 'avant' | 'apres';

export interface EtatApplication {
  readonly chargement: EtatChargement;
  /** Objet courant (tronçon ou boisement) affiché dans la fiche et surligné sur la carte. */
  readonly objetId: string | null;
  readonly scenario: { readonly id: string | null; readonly vue: VueScenario };
  readonly filtres: Filtres;
  /**
   * Secteur choisi (code commune). Les identifiants sont filtrés par le complément
   * de secteurs contrôlé (F02/F06), indépendamment des chiffres précalculés.
   */
  readonly secteur: string | null;
  /** Sélection personnelle (F18) : identifiants seulement ; persistance à l’étape 10. */
  readonly selectionPersonnelle: readonly string[];
  readonly selectionScenarios: readonly string[];
}

export const FILTRES_VIDES: Filtres = Object.freeze({ natures: [], etats: [], composanteId: null, texte: '', longueurMin:null, longueurMax:null, influenceMin:null, influenceMax:null, tri:'catalogue', effet:'tous' });

const initial: EtatApplication = {
  chargement: { etat: 'inactif' },
  objetId: null,
  scenario: { id: null, vue: 'avant' },
  filtres: FILTRES_VIDES,
  secteur: null,
  selectionPersonnelle: [],
  selectionScenarios: [],
};
export const ETAT_INITIAL: EtatApplication = Object.freeze(initial);

export type Action =
  | { readonly type: 'chargement/demarre'; readonly source: string }
  | { readonly type: 'chargement/termine'; readonly source: string; readonly resultat: ResultatChargement }
  | { readonly type: 'objet/selectionne'; readonly id: string | null }
  | { readonly type: 'scenario/choisi'; readonly id: string | null }
  | { readonly type: 'scenario/vue'; readonly vue: VueScenario }
  | { readonly type: 'filtres/modifies'; readonly filtres: Partial<Filtres> }
  | { readonly type: 'filtres/reinitialises' }
  | { readonly type: 'secteur/choisi'; readonly code: string | null }
  | { readonly type: 'selection/ajoutee'; readonly id: string }
  | { readonly type: 'selection/retiree'; readonly id: string }
  | { readonly type: 'selection/videe' }
  | {readonly type:'selection/restauree';readonly objets:readonly string[];readonly scenarios:readonly string[]}
  | {readonly type:'selection/scenario-ajoute';readonly id:string}
  | {readonly type:'selection/scenario-retire';readonly id:string};
