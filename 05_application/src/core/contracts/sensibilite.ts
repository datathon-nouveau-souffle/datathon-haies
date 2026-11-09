import type { ValeurPriorite } from './v0_3';

/** Extension indépendante 1.0 : les anciennes variantes 0.3 restent lisibles, sans qualification D03. */
export interface ValeurSensibilite extends Omit<ValeurPriorite, 'paires_perdues'> {
  readonly paires_perdues: number | null;
}
export interface VarianteSensibilite {
  readonly variante_id: string;
  readonly tolerance_m: 0 | 1 | 2 | 5 | 10;
  readonly reference_paires: number | null;
  readonly valeurs: readonly ValeurSensibilite[];
  /** Précalcul hors navigateur ; contrôlé à la lecture, jamais une confiance statistique. */
  readonly comparaison: { readonly jaccard: number | null; readonly spearman: number | null };
}
export interface FichierSensibilite {
  readonly schema_version: '1.0';
  readonly fictif: boolean;
  readonly millesime: 2016;
  readonly metric_id: 'influence_paires_bois_v1';
  readonly unite: 'pourcent_paires_reference';
  readonly reference_id: string;
  readonly paquet_parametres_hash: string;
  readonly provenance: {
    readonly producteur: string;
    readonly entree_sha256: string;
    /** Règle commune à toutes les tolérances ; indispensable pour une production réelle. */
    readonly regle_raccord: string;
  };
  readonly variantes: readonly VarianteSensibilite[];
}
