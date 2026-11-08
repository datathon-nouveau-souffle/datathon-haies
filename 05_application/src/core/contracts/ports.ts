/**
 * Frontière carte (implémentée à l’étape 4 dans `src/map/`, avec Leaflet 1.9.4).
 * Les fonctions appellent ce port ; aucune n’importe Leaflet directement.
 */

/** [ouest, sud, est, nord] en degrés, EPSG:4326. */
export type Emprise = readonly [number, number, number, number];

export interface MapPort {
  cadrer(emprise: Emprise): void;
  /** `null` efface la sélection. Identifiants inconnus ignorés par l’adaptateur. */
  selectionner(id: string | null): void;
  surligner(ids: readonly string[]): void;
  activerCouche(coucheId: string, active: boolean): void;
  liberer(): void;
}
