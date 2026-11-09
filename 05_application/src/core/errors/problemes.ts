/**
 * Problèmes de validation et de chargement : codes stables pour les tests,
 * messages en français pour l’utilisateur (pas de trace technique brute).
 */

export type Gravite = 'erreur' | 'avertissement';

export type CodeProbleme =
  | 'json_illisible'
  | 'type_invalide'
  | 'champ_manquant'
  | 'valeur_interdite'
  | 'version_inattendue'
  | 'id_duplique'
  | 'id_different_source'
  | 'reference_orpheline'
  | 'etat_incompatible'
  | 'unite_incoherente'
  | 'empreinte_incoherente'
  | 'empreinte_non_verifiable'
  | 'coordonnees_hors_lonlat'
  | 'geometrie_invalide'
  | 'valeur_sans_indicateur'
  | 'fictif_mal_signale'
  | 'variantes_identifiants_differents'
  | 'longueur_scenario_differente'
  | 'rang_incoherent'
  | 'resultat_absent';

export interface Probleme {
  readonly code: CodeProbleme;
  readonly gravite: Gravite;
  /** Nom de fichier du paquet (`troncons.geojson`…). */
  readonly fichier: string;
  /** Chemin JSON lisible, ex. `features[3].properties.id`. */
  readonly chemin: string;
  readonly message: string;
}

/** Au-delà, les problèmes de même code et fichier sont résumés (pas de liste de 15 000 lignes). */
export const LIMITE_PAR_CODE = 20;

export class CollecteurProblemes {
  private readonly liste: Probleme[] = [];
  private readonly compte = new Map<string, number>();

  ajouter(p: Probleme): void {
    const cle = `${p.fichier}|${p.code}`;
    const n = (this.compte.get(cle) ?? 0) + 1;
    this.compte.set(cle, n);
    if (n <= LIMITE_PAR_CODE) this.liste.push(p);
  }

  erreur(code: CodeProbleme, fichier: string, chemin: string, message: string): void {
    this.ajouter({ code, gravite: 'erreur', fichier, chemin, message });
  }

  avertissement(code: CodeProbleme, fichier: string, chemin: string, message: string): void {
    this.ajouter({ code, gravite: 'avertissement', fichier, chemin, message });
  }

  get aDesErreurs(): boolean {
    return this.liste.some(p => p.gravite === 'erreur');
  }

  resultat(): readonly Probleme[] {
    const resumes: Probleme[] = [];
    for (const [cle, n] of this.compte) {
      if (n <= LIMITE_PAR_CODE) continue;
      const [fichier = '', code] = cle.split('|') as [string, CodeProbleme];
      const exemple = this.liste.find(p => p.fichier === fichier && p.code === code);
      resumes.push({
        code,
        gravite: exemple?.gravite ?? 'erreur',
        fichier,
        chemin: '…',
        message: `${n - LIMITE_PAR_CODE} autre(s) problème(s) du même type non détaillé(s).`,
      });
    }
    return [...this.liste, ...resumes];
  }
}

export const erreurs = (ps: readonly Probleme[]): readonly Probleme[] => ps.filter(p => p.gravite === 'erreur');
export const avertissements = (ps: readonly Probleme[]): readonly Probleme[] =>
  ps.filter(p => p.gravite === 'avertissement');

/** Cause d’un échec de chargement, distincte d’un paquet invalide ou vide. */
export type CauseEchec = 'reseau' | 'http' | 'json';

export interface EchecChargement {
  readonly fichier: string;
  readonly cause: CauseEchec;
  readonly statutHttp: number | null;
  readonly message: string;
}

export function messageEchec(e: EchecChargement): string {
  switch (e.cause) {
    case 'reseau':
      return `Le fichier ${e.fichier} n’a pas pu être téléchargé (réseau indisponible ou adresse injoignable). Vérifier la connexion puis recharger.`;
    case 'http':
      return `Le fichier ${e.fichier} est introuvable ou refusé par le serveur (code ${e.statutHttp ?? '?'}). Vérifier que le paquet est complet.`;
    case 'json':
      return `Le fichier ${e.fichier} n’est pas un JSON lisible. Il est peut-être tronqué ou corrompu.`;
  }
}
