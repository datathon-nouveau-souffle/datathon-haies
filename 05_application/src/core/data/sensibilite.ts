/** Contrôles de statistiques sur résultats précalculés ; aucun calcul de réseau. */
import type { ValeurSensibilite, VarianteSensibilite, FichierSensibilite } from '../contracts/sensibilite';

export function groupeTete(valeurs: readonly ValeurSensibilite[]): ReadonlySet<string> {
  const positives = valeurs.filter(v => v.paires_perdues !== null && v.paires_perdues > 0).sort((a, b) => b.paires_perdues! - a.paires_perdues!);
  if (!positives.length) return new Set();
  const seuil = positives[Math.min(50, positives.length) - 1]!.paires_perdues!;
  return new Set(positives.filter(v => v.paires_perdues! >= seuil).map(v => v.source_uid));
}

function rangsMoyens(valeurs: readonly number[]): number[] {
  const ordre = valeurs.map((_, i) => i).sort((a, b) => valeurs[b]! - valeurs[a]!);
  const rangs: number[] = [];
  for (let i = 0; i < ordre.length;) {
    let j = i + 1;
    while (j < ordre.length && valeurs[ordre[j]!] === valeurs[ordre[i]!]) j++;
    for (let k = i; k < j; k++) rangs[ordre[k]!] = (i + 1 + j) / 2;
    i = j;
  }
  return rangs;
}
export function spearman(a: readonly number[], b: readonly number[]): number | null {
  if (a.length !== b.length || a.length < 2) return null;
  const x = rangsMoyens(a), y = rangsMoyens(b);
  const mx = x.reduce((s, v) => s + v, 0) / x.length;
  const my = y.reduce((s, v) => s + v, 0) / y.length;
  let xx = 0, yy = 0, xy = 0;
  for (let i = 0; i < x.length; i++) {
    const dx = x[i]! - mx, dy = y[i]! - my;
    xx += dx * dx; yy += dy * dy; xy += dx * dy;
  }
  return xx === 0 || yy === 0 ? null : Math.max(-1, Math.min(1, xy / Math.sqrt(xx * yy)));
}
export function controleComparaison(ref: VarianteSensibilite, v: VarianteSensibilite): VarianteSensibilite['comparaison'] {
  const a = new Map(ref.valeurs.map(x => [x.source_uid, x.paires_perdues]));
  const b = new Map(v.valeurs.map(x => [x.source_uid, x.paires_perdues]));
  if (!a.size || a.size !== b.size || [...a].some(([id, n]) => n === null || b.get(id) == null) || !ref.reference_paires || !v.reference_paires)
    return { jaccard: null, spearman: null };
  const ta = groupeTete(ref.valeurs), tb = groupeTete(v.valeurs);
  const union = new Set([...ta, ...tb]);
  const ids = [...a.keys()].filter(id => a.get(id)! > 0 || b.get(id)! > 0).sort();
  return { jaccard: union.size ? [...ta].filter(id => tb.has(id)).length / union.size : null,
    spearman: spearman(ids.map(id => a.get(id)!), ids.map(id => b.get(id)!)) };
}
export function etatStabilite(f: FichierSensibilite): 'stable' | 'sensible' | 'non_evaluee' {
  const centrales = [1, 2, 5].map(t => f.variantes.find(v => v.tolerance_m === t));
  if (centrales.some(v => !v || v.comparaison.jaccard === null || v.comparaison.spearman === null)) return 'non_evaluee';
  return centrales.every(v => v!.comparaison.jaccard! >= 0.8 && v!.comparaison.spearman! >= 0.9) ? 'stable' : 'sensible';
}
