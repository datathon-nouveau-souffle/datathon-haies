/**
 * Classes d’affichage du mode de coloration « Liaisons coupées si elle disparaît ».
 * Affichage seulement : les valeurs (paires de bois séparées au retrait simulé) viennent du produit
 * `priorites` livré et ne sont ni recalculées ni arrondies ici. Les seuils sont tirés des données
 * (quartiles des valeurs strictement positives), jamais réglés à la main.
 */

export interface ClasseLiaisons {
  readonly nom: string;
  readonly couleur: string;
  /** Épaisseur de base du trait (avant l’affinage au dézoom). */
  readonly epaisseur: number;
}

/** Classe 0 : aucune liaison coupée (gris clair, trait fin) ; classes 1 à 4 : couleurs vives, trait plus épais. */
export const GRIS_LIAISONS: ClasseLiaisons = { nom: 'Aucune liaison coupée', couleur: '#b9c0c4', epaisseur: 1 };
const VIVES: readonly Omit<ClasseLiaisons, 'nom'>[] = [
  { couleur: '#fdae61', epaisseur: 3.5 },
  { couleur: '#f46d43', epaisseur: 4 },
  { couleur: '#d73027', epaisseur: 4.5 },
  { couleur: '#7f0000', epaisseur: 5 },
];

export interface ClassesLiaisons {
  /** Bornes hautes (incluses) des classes vives, strictement croissantes ; la dernière classe n’a pas de borne haute. */
  readonly bornes: readonly number[];
  /** Index 0 : gris ; 1.. : classes vives. */
  readonly classes: readonly ClasseLiaisons[];
}

const quantile = (tries: readonly number[], p: number): number => tries[Math.floor(p * (tries.length - 1))]!;

/** Quartiles des valeurs strictement positives ; les doublons de bornes sont fusionnés (peu de valeurs distinctes). */
export function classesLiaisons(valeurs: Iterable<number | null | undefined>): ClassesLiaisons {
  const positives = [...valeurs].filter((v): v is number => v != null && v > 0).sort((a, b) => a - b);
  const bornes: number[] = [];
  if (positives.length) {
    for (const p of [0.25, 0.5, 0.75]) {
      const b = quantile(positives, p);
      if (b > (bornes.at(-1) ?? 0) && b < positives.at(-1)!) bornes.push(b);
    }
  }
  const nombreVives = bornes.length + 1;
  const decalage = VIVES.length - nombreVives;
  const nom = (i: number): string => {
    const bas = i === 0 ? 1 : bornes[i - 1]! + 1;
    if (i === bornes.length) return `${bas} et plus`;
    const haut = bornes[i]!;
    return bas === haut ? `${bas}` : `${bas} à ${haut}`;
  };
  return {
    bornes,
    classes: [GRIS_LIAISONS, ...Array.from({ length: nombreVives }, (_, i) => ({ nom: nom(i), ...VIVES[i + decalage]! }))],
  };
}

/** Index de classe : 0 = aucune liaison coupée, 1.. = classes vives ; −1 = non calculé. */
export function classeLiaisons(valeur: number | null | undefined, c: ClassesLiaisons): number {
  if (valeur == null) return -1;
  if (valeur <= 0) return 0;
  const i = c.bornes.findIndex(b => valeur <= b);
  return 1 + (i === -1 ? c.bornes.length : i);
}
