/**
 * Contrat d’échange v0.2 (PLAN_MVP.md, branche mvp/contrats-lots ; exports L2 PR #15).
 * Types des fichiers TELS QU’ILS SONT PRODUITS. Ils ne garantissent rien à eux seuls :
 * tout JSON reçu passe par `core/data/valider.ts` avant d’être typé ainsi.
 */

export const VERSION_COEUR = '0.2' as const;

export const NATURES = ['haie', 'CR', 'ZB'] as const;
export type Nature = (typeof NATURES)[number];

export const ETATS_TRONCON = ['existant', 'candidat_restauration'] as const;
export type EtatTroncon = (typeof ETATS_TRONCON)[number];

export const TYPES_SCENARIO = ['retrait', 'restauration'] as const;
export type TypeScenario = (typeof TYPES_SCENARIO)[number];

/** `fictif` : fixture ; `calcule` : méthode convenue appliquée (effet biologique NON validé) ; `non_valide` : en attente de revue. */
export const STATUTS_SCENARIO = ['fictif', 'calcule', 'non_valide'] as const;
export type StatutScenario = (typeof STATUTS_SCENARIO)[number];

export type Position = readonly [number, number, ...number[]];

export interface LigneGeo {
  readonly type: 'LineString' | 'MultiLineString';
  readonly coordinates: readonly Position[] | readonly (readonly Position[])[];
}

export interface PolygoneGeo {
  readonly type: 'Polygon' | 'MultiPolygon';
  readonly coordinates: readonly (readonly Position[])[] | readonly (readonly (readonly Position[])[])[];
}

export interface ProprietesTroncon {
  /** Égal à `source_uid` dans le minimal v0.2 (objet source entier). */
  readonly id: string;
  readonly source_uid: string;
  readonly nature: Nature;
  readonly etat: EtatTroncon;
  /** Calculée en EPSG:2154 par le producteur. */
  readonly longueur_m: number;
  /** `null` : pas de composante calculée (≠ chaîne vide). */
  readonly composante_id: string | null;
  /** `null` : non calculé. `0` est réservé à un résultat réellement calculé. */
  readonly dpc: number | null;
}

export interface Troncon {
  readonly type: 'Feature';
  readonly properties: ProprietesTroncon;
  readonly geometry: LigneGeo;
}

export interface ProprietesBoisement {
  readonly id: string;
  readonly surface_m2: number;
  readonly source_uid?: string;
  readonly composante_id?: string | null;
}

export interface Boisement {
  readonly type: 'Feature';
  readonly properties: ProprietesBoisement;
  readonly geometry: PolygoneGeo;
}

export interface CollectionGeo<F> {
  readonly type: 'FeatureCollection';
  readonly features: readonly F[];
}

export interface Scenario {
  readonly id: string;
  readonly type: TypeScenario;
  readonly troncons_ids: readonly string[];
  readonly longueur_m: number;
  readonly indicateur_avant: number | null;
  readonly indicateur_apres: number | null;
  readonly unite: string | null;
  readonly statut: StatutScenario;
}

export interface FichierScenarios {
  readonly schema_version: typeof VERSION_COEUR;
  /** `[]` est un paquet sans scénario précalculé, pas un échec. */
  readonly scenarios: readonly Scenario[];
}

/**
 * Indicateur principal. `null` tant que D01 n’est pas tranchée.
 * Précision v0.3 (proposition C0) : objet avec au moins `id` et `unite`.
 */
export interface Indicateur {
  readonly id: string;
  readonly unite: string;
  readonly libelle?: string;
}

export interface Parametres {
  readonly tolerance_raccord_m: number | null;
  readonly dmax_m: number | null;
  /** SHA-256 du JSON UTF-8 sans espaces, clés triées, ce champ exclu. */
  readonly parametres_hash: string;
  readonly [autre: string]: unknown;
}

export interface Metadata {
  readonly schema_version: typeof VERSION_COEUR;
  readonly fictif: boolean;
  readonly millesime: number;
  readonly source: string;
  readonly projection_calcul: 'EPSG:2154';
  readonly parametres: Parametres;
  readonly indicateur: Indicateur | null;
  readonly limites: readonly string[];
  /** Champs descriptifs additionnels autorisés (attribution, identifiants…). */
  readonly [autre: string]: unknown;
}

/** Les quatre fichiers du cœur v0.2, après validation. */
export interface FichiersCoeur {
  readonly troncons: CollectionGeo<Troncon>;
  readonly boisements: CollectionGeo<Boisement>;
  readonly scenarios: FichierScenarios;
  readonly metadata: Metadata;
}

export const NOMS_FICHIERS_COEUR = {
  troncons: 'troncons.geojson',
  boisements: 'boisements.geojson',
  scenarios: 'scenarios.json',
  metadata: 'metadata.json',
} as const satisfies Record<keyof FichiersCoeur, string>;
