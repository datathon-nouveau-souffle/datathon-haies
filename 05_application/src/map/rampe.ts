// Rampe A1, sans dépendance à Leaflet (testable hors navigateur).
/** Rampe terre à 5 paliers (luminance décroissante, lisible en daltonisme), interpolée linéairement en RVB. */
export function couleurRampe(t: number, paliers: readonly string[]): string {
  const x = Math.min(1, Math.max(0, t)) * (paliers.length - 1);
  const i = Math.min(paliers.length - 2, Math.floor(x));
  const f = x - i;
  const rvb = (h: string): number[] => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
  const a = rvb(paliers[i]!), b = rvb(paliers[i + 1]!);
  return '#' + a.map((v, k) => Math.round(v + (b[k]! - v) * f).toString(16).padStart(2, '0')).join('');
}
/** Valeur normalisée sur échelle logarithmique : 1 → 0, max → 1 ; 0 et non calculé traités à part. */
export const normaliserLog = (v: number, max: number): number => max <= 1 ? 1 : Math.log(v) / Math.log(max);
