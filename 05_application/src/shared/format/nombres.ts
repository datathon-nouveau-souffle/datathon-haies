/** Formats français (Intl), espaces insécables avant les unités. `null` reste `null` : à l’appelant d’afficher « non calculé ». */
const nf = (max: number): Intl.NumberFormat => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: max });
const ENTIER = nf(0);
const UN = nf(1);
const DEUX = nf(2);
const NBSP = ' ';

export function longueur(m: number | null): string | null {
  if (m === null) return null;
  return m >= 1000 ? `${UN.format(m / 1000)}${NBSP}km` : `${ENTIER.format(m)}${NBSP}m`;
}

export function surface(m2: number | null): string | null {
  if (m2 === null) return null;
  return m2 >= 10_000 ? `${DEUX.format(m2 / 10_000)}${NBSP}ha` : `${ENTIER.format(m2)}${NBSP}m²`;
}

export function nombre(v: number | null, decimales = 2): string | null {
  return v === null ? null : nf(decimales).format(v);
}

export function compte(n: number, singulier: string, pluriel = `${singulier}s`): string {
  return `${ENTIER.format(n)}${NBSP}${n > 1 ? pluriel : singulier}`;
}
