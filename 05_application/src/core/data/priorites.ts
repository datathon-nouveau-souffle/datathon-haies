/**
 * Lecture des priorités structurelles validées (extension `priorites` 1.0, DECISION_D01).
 * Index pur et mémorisé : aucune valeur n’est recalculée, arrondie ou complétée ici.
 * Une haie absente du produit reste « non calculée » ; elle n’est jamais assimilée à zéro.
 */
import type { PaquetDonnees } from '../contracts/modele';
import type { FichierPriorites, ValeurPriorite } from '../contracts/v0_3';

export interface IndexPriorites {
  readonly fichier: FichierPriorites;
  readonly parId: ReadonlyMap<string, ValeurPriorite>;
  /** Nombre de rangs denses distincts (dernier niveau compris). */
  readonly niveaux: number;
  /** Nombre d’objets par rang : ex æquo. */
  readonly parRang: ReadonlyMap<number, number>;
  /** Effet calculé strictement positif (au moins une paire séparée). */
  readonly positifs: number;
  /** Zéro calculé : aucune paire séparée. */
  readonly nuls: number;
}

const cache = new WeakMap<FichierPriorites, IndexPriorites>();

export function indexPriorites(p: PaquetDonnees): IndexPriorites | null {
  const e = p.extensions.priorites;
  if (e.etat !== 'disponible') return null;
  const fichier = e.donnees;
  const deja = cache.get(fichier);
  if (deja) return deja;
  const parId = new Map<string, ValeurPriorite>();
  const parRang = new Map<number, number>();
  let positifs = 0;
  let nuls = 0;
  for (const v of fichier.valeurs) {
    parId.set(v.source_uid, v);
    if (v.rang !== null) parRang.set(v.rang, (parRang.get(v.rang) ?? 0) + 1);
    if (v.valeur !== null) {
      if (v.paires_perdues > 0) positifs++;
      else nuls++;
    }
  }
  const index: IndexPriorites = { fichier, parId, niveaux: parRang.size, parRang, positifs, nuls };
  cache.set(fichier, index);
  return index;
}

export type EffetPriorite = 'positif' | 'nul' | 'non_calcule';

/** Classe d’un objet : `non_calcule` si absent du produit ou valeur null. */
export function effetDe(index: IndexPriorites | null, id: string): EffetPriorite {
  const v = index?.parId.get(id);
  if (!v || v.valeur === null) return 'non_calcule';
  return v.paires_perdues > 0 ? 'positif' : 'nul';
}

/**
 * Ordre d’affichage stable : paires perdues décroissantes, puis identifiant ; non calculés en dernier.
 * Même convention que le producteur (rang dense, ordre secondaire par ID).
 */
export function comparerInfluence(index: IndexPriorites | null, a: string, b: string): number {
  const va = index?.parId.get(a);
  const vb = index?.parId.get(b);
  const pa = va && va.valeur !== null ? va.paires_perdues : -1;
  const pb = vb && vb.valeur !== null ? vb.paires_perdues : -1;
  return pb - pa || (a < b ? -1 : a > b ? 1 : 0);
}
