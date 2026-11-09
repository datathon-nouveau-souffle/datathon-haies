import type { Scenario } from './v0_2';
import type { Candidat } from './v0_3';

/** Extension indépendante : le cœur v0.2 conserve indicateur=null et ses scénarios d’origine. */
export interface FichierRestaurations {
  readonly schema_version: '1.0';
  readonly fictif: boolean;
  readonly millesime: number;
  readonly metric_id: 'paires_bois_reliees_v1';
  readonly unite: 'paires_bois';
  readonly reference_paires: number;
  readonly paquet_parametres_hash: string;
  readonly candidats_parametres_hash: string;
  readonly parametres: Readonly<Record<string, unknown>> & { readonly parametres_hash: string; readonly tolerance_raccord_m: 0 };
  readonly scenarios: readonly {
    readonly id: string; readonly candidat_id: string; readonly gain_paires: number;
    readonly paires_apres: number; readonly longueur_m: number; readonly statut: 'calcule';
  }[];
}

/** Vue unifiée après validation ; une liaison historique reste hors du catalogue 2016. */
export interface ScenarioAffichable extends Scenario {
  readonly candidat?: Candidat;
  readonly metric_id?: 'paires_bois_reliees_v1';
}
