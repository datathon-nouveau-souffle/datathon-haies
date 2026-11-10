/**
 * Modèle interne consommé par les fonctions F01–F24 : paquet validé, gelé et indexé.
 * Il ne modifie aucune valeur source ; les vues dérivées vivent dans `core/state`.
 */
import type { Boisement, FichiersCoeur, Metadata, Troncon } from './v0_2';
import type { FichiersExtensions, Manifeste, NomExtension } from './v0_3';
import type { ScenarioAffichable } from './restaurations';
import type { Probleme } from '../errors/problemes';

/** Disponibilité d’une entrée facultative : absente ≠ en erreur ≠ invalide. */
export type Disponibilite<T> =
  | { readonly etat: 'disponible'; readonly donnees: T }
  | { readonly etat: 'absente'; readonly raison: string }
  | { readonly etat: 'erreur'; readonly message: string }
  | { readonly etat: 'invalide'; readonly problemes: readonly Probleme[] };

export interface VersionPaquet {
  readonly coeur: '0.2';
  /** `null` : paquet v0.2 hérité sans `paquet.json`. */
  readonly manifeste: '0.3' | null;
  readonly parametres_hash: string;
  readonly millesime: number;
}

export interface PaquetDonnees {
  readonly chargerContexte?: () => Promise<Disponibilite<import('./contexte').FichierContexte>>;
  readonly version: VersionPaquet;
  /** Recopié de `metadata.fictif` : toute vue et tout export doivent le montrer. */
  readonly fictif: boolean;
  readonly metadata: Metadata;
  readonly troncons: readonly Troncon[];
  readonly boisements: readonly Boisement[];
  readonly scenarios: readonly ScenarioAffichable[];
  readonly index: {
    readonly troncons: ReadonlyMap<string, Troncon>;
    readonly boisements: ReadonlyMap<string, Boisement>;
    readonly scenarios: ReadonlyMap<string, ScenarioAffichable>;
  };
  readonly extensions: { readonly [E in NomExtension]: Disponibilite<FichiersExtensions[E]> };
  readonly manifeste: Manifeste | null;
  /** Avertissements non bloquants (empreinte non vérifiable, longueur de scénario…). */
  readonly avertissements: readonly Probleme[];
}

export type ResultatChargement =
  | { readonly etat: 'pret'; readonly paquet: PaquetDonnees }
  | { readonly etat: 'invalide'; readonly problemes: readonly Probleme[] }
  | {
      readonly etat: 'echec';
      readonly fichier: string;
      readonly cause: 'reseau' | 'http' | 'json';
      readonly statutHttp: number | null;
      readonly message: string;
    };

export type { FichiersCoeur };
