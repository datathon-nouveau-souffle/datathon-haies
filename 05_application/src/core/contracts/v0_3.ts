/**
 * Extensions v0.3 — PROPOSITION C0 (étape 2), à relire par C1/Rayan avant production réelle.
 * Règle de compatibilité : v0.3 est purement additive. Les quatre fichiers du cœur restent
 * en v0.2, inchangés. Un dossier sans `paquet.json` est lu comme un paquet v0.2 « hérité » :
 * toutes les extensions sont alors `absente`, sans erreur.
 */
import type { CollectionGeo, PolygoneGeo } from './v0_2';

export const VERSION_EXTENSIONS = '0.3' as const;
export const NOM_MANIFESTE = 'paquet.json' as const;

export const EXTENSIONS = ['sources', 'communes', 'historique', 'variantes', 'secteurs', 'chronologie', 'mailles', 'priorites', 'candidats', 'sensibilite', 'restaurations', 'contexte'] as const;
export type NomExtension = (typeof EXTENSIONS)[number];

/** `paquet.json` : index des fichiers ; évite de deviner par des requêtes 404. */
export interface Manifeste {
  readonly schema_version: typeof VERSION_EXTENSIONS;
  readonly contrat_coeur: '0.2';
  /** Doit être identique à `metadata.fictif`. */
  readonly fictif: boolean;
  readonly fichiers: {
    readonly troncons: string;
    readonly boisements: string;
    readonly scenarios: string;
    readonly metadata: string;
  } & { readonly [E in NomExtension]?: string };
}

// ── Provenance (F21, F19) ────────────────────────────────────────────────
export const STATUTS_SOURCE = ['controlee', 'candidate'] as const;
export type StatutSource = (typeof STATUTS_SOURCE)[number];

export interface Source {
  readonly source_id: string;
  readonly titre: string;
  readonly producteur: string;
  readonly licence: string;
  /** `controlee` : licence lue et jeu contrôlé ; `candidate` : repérée seulement. */
  readonly statut: StatutSource;
  readonly url: string;
  readonly millesime: number | null;
  /** Date de récupération (≠ millésime), AAAA-MM-JJ. */
  readonly date_recuperation: string | null;
  readonly empreinte_sha256: string | null;
  readonly transformations: readonly string[];
  /** Couches du paquet issues de cette source (`troncons`, `boisements`…) ; facultatif, additif (étape 5). */
  readonly couches?: readonly string[];
}

export interface FichierSources {
  readonly schema_version: typeof VERSION_EXTENSIONS;
  readonly sources: readonly Source[];
}

// ── Communes du pilote (F02, F06) ────────────────────────────────────────
export const COUVERTURES = ['complete', 'partielle'] as const;
export type Couverture = (typeof COUVERTURES)[number];

export interface Commune {
  readonly type: 'Feature';
  readonly properties: { readonly code: string; readonly nom: string; readonly couverture: Couverture };
  readonly geometry: PolygoneGeo;
}

export interface FichierCommunes extends CollectionGeo<Commune> {
  readonly schema_version: typeof VERSION_EXTENSIONS;
}

// ── Historique et appariements (F07, F12) — dépend de D02 ────────────────
export const STATUTS_APPARIEMENT = ['apparie', 'ambigu', 'apparu', 'disparu'] as const;
export type StatutAppariement = (typeof STATUTS_APPARIEMENT)[number];

export interface Appariement {
  readonly groupe_id: string;
  /** Les identifiants H11 ne persistent pas entre années : un membre = (année, source_uid). */
  readonly membres: readonly { readonly annee: number; readonly source_uid: string }[];
  readonly statut: StatutAppariement;
}

export interface FichierHistorique {
  readonly schema_version: typeof VERSION_EXTENSIONS;
  readonly annees: readonly number[];
  readonly methode: { readonly id: string; readonly description: string; readonly tolerance_m: number | null };
  readonly appariements: readonly Appariement[];
}

// ── Variantes de sensibilité (F17) — dépend de D03 ───────────────────────
export interface ValeurVariante {
  readonly source_uid: string;
  readonly valeur: number | null;
  /** Rang non arrondi ; `null` si non classé. Un rang exige une valeur. */
  readonly rang: number | null;
}

export interface Variante {
  readonly variante_id: string;
  readonly libelle: string;
  readonly parametres: Readonly<Record<string, unknown>>;
  readonly parametres_hash: string;
  readonly valeurs: readonly ValeurVariante[];
}

export interface FichierVariantes {
  readonly schema_version: typeof VERSION_EXTENSIONS;
  readonly metric_id: string;
  /** Une seule unité pour toutes les variantes : comparaison sans conversion. */
  readonly unite: string;
  readonly reference_id: string;
  readonly variantes: readonly Variante[];
}

/** Statistiques F06, format indépendant 1.0 ; cœur v0.2 et manifeste v0.3 conservés. */
export interface Secteur {
  readonly id: string;
  readonly nom: string;
  readonly couverture: Couverture;
  readonly emprise: readonly [number, number, number, number];
  readonly longueur_haies_m: number | null;
  readonly nombre_objets: number | null;
  readonly surface_boisee_m2: number | null;
  readonly surface_couverte_m2: number;
  readonly troncons_ids: readonly string[];
  readonly fragmentation: null;
}
export interface FichierSecteurs {
  readonly schema_version: '1.0';
  readonly millesime: number;
  readonly projection_calcul: 'EPSG:2154';
  readonly regle: 'union-geometrique-frontiere-code-croissant-v1';
  readonly sources_ids: readonly string[];
  readonly secteurs: readonly Secteur[];
}

export interface EtatHistorique {
 readonly annee: number; readonly dossier: string; readonly archive: string;
 readonly haies: number; readonly bois: number; readonly longueur_haies_m: number;
 readonly surface_boisee_m2: number; readonly anomalies_2000: readonly string[];
}
export interface Chronologie { readonly schema_version: '1.0'; readonly mode:'descriptif'; readonly etats:readonly EtatHistorique[] }
export interface Maille {
 readonly type:'Feature'; readonly properties:{readonly id:string; readonly couverture:Couverture; readonly surface_couverte_m2:number; readonly longueurs_m:Readonly<Record<'1947'|'2010'|'2016',number>>}; readonly geometry:PolygoneGeo;
}
export interface Mailles extends CollectionGeo<Maille> {
 readonly schema_version:'1.0'; readonly mode:'descriptif'; readonly taille_m:1000; readonly origine:readonly [0,0]; readonly projection_calcul:'EPSG:2154'; readonly regle_frontiere:'x-puis-y-croissants';
}
// ── Liaisons candidates à restaurer (F12) — méthode D02, étape 13 ───────────
export const STATUTS_CANDIDAT = ['candidat', 'indetermine', 'exclu'] as const;
export type StatutCandidat = (typeof STATUTS_CANDIDAT)[number];

export interface Candidat {
  readonly id: string;
  /** Année source du tracé historique (dans `parametres.source_annees`). */
  readonly source_annee: number;
  /** Identifiant de l’objet historique : traçabilité à la source. */
  readonly source_uid: string;
  readonly statut: StatutCandidat;
  /** Obligatoire (texte) pour `indetermine`/`exclu` ; `null` pour `candidat`. */
  readonly raison: string | null;
  readonly longueur_m: number;
  /** Part du tracé couverte par le réseau récent (±T), dans [0,1] ; `null` si indéterminé. */
  readonly couverture: number | null;
  /** Gain structurel du rétablissement isolé (méthode D01) ; `null` = non calculé. */
  readonly gain_paires: number | null;
  readonly geometry: import('./v0_2').LigneGeo;
}

/** `candidats.json` : produit descriptif du pipeline (D02) ; aucune disparition prouvée ni parcelle disponible. */
export interface FichierCandidats {
  readonly schema_version: '1.0';
  readonly mode: 'descriptif';
  /** Cliché « présent » servant de référence de couverture ; doit égaler le millésime du paquet. */
  readonly millesime_reference: number;
  readonly parametres: Readonly<Record<string, unknown>> & {
    readonly tolerance_m: number;
    readonly seuil_couverture: number;
    readonly source_annees: readonly number[];
    readonly parametres_hash: string;
  };
  readonly bilan?: readonly { readonly annee: number; readonly haies: number; readonly statuts: Readonly<Record<StatutCandidat, number>> }[];
  readonly candidats: readonly Candidat[];
}

// ── Priorités structurelles (F09/F10/F15) — méthode D01, étape 12 ───────────
/** Seule métrique prise en charge : influence structurelle sur les paires de bois reliées (DECISION_D01). Ce n’est pas un dPC. */
export const METRIQUE_PRIORITE = 'influence_paires_bois_v1' as const;
export const UNITE_PRIORITE = 'pourcent_paires_reference' as const;

export interface ValeurPriorite {
  /** Parent H11 : en v0.2, égal à l’id du tronçon. */
  readonly source_uid: string;
  /** Paires de bois qui ne sont plus reliées après retrait interne de tous les segments du parent. Entier ≥ 0. */
  readonly paires_perdues: number;
  /** 100 × paires_perdues / reference_paires ; `null` si la référence est nulle (jamais 0 par substitution). */
  readonly valeur: number | null;
  /** Rang dense décroissant sur paires_perdues ; `null` si valeur `null`. Ex æquo = même rang. */
  readonly rang: number | null;
}

/** `priorites.json` : produit séparé du pipeline (04_pipeline/priorite/reference/), copié sans modification. */
export interface FichierPriorites {
  readonly schema_version: '1.0';
  readonly fictif: boolean;
  readonly millesime: number;
  readonly metric_id: typeof METRIQUE_PRIORITE;
  readonly unite: typeof UNITE_PRIORITE;
  /** Paires non ordonnées de bois reliées dans la référence (dénominateur global fixe). */
  readonly reference_paires: number;
  readonly parametres: Readonly<Record<string, unknown>> & { readonly parametres_hash: string };
  readonly valeurs: readonly ValeurPriorite[];
}

export interface FichiersExtensions {
 readonly contexte: import('./contexte').FichierContexte;
 readonly restaurations: import('./restaurations').FichierRestaurations;
 readonly sensibilite: import('./sensibilite').FichierSensibilite;
 readonly candidats: FichierCandidats;
 readonly priorites: FichierPriorites;
 readonly mailles:Mailles;
 readonly chronologie: Chronologie;
  readonly secteurs: FichierSecteurs;
  readonly sources: FichierSources;
  readonly communes: FichierCommunes;
  readonly historique: FichierHistorique;
  readonly variantes: FichierVariantes;
}
