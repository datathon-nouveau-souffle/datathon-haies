/**
 * Calculs géométriques légers côté navigateur, réservés aux CONTRÔLES de cohérence
 * (ordre de grandeur des unités, emprise d’affichage). Les mesures de référence restent
 * celles du producteur, calculées en EPSG:2154.
 */
import type { Emprise } from '../contracts/ports';

const RAYON_TERRE_M = 6_371_008.8;
const rad = (d: number): number => (d * Math.PI) / 180;

type Pos = readonly number[];

/** Distance de grand cercle (haversine) en mètres. */
export function distanceM(a: Pos, b: Pos): number {
  const [lon1 = 0, lat1 = 0] = a;
  const [lon2 = 0, lat2 = 0] = b;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAYON_TERRE_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function longueurLigneM(lignes: readonly (readonly Pos[])[]): number {
  let total = 0;
  for (const ligne of lignes) for (let i = 1; i < ligne.length; i++) total += distanceM(ligne[i - 1]!, ligne[i]!);
  return total;
}

/** Aire approchée (projection équirectangulaire locale) d’un anneau, en m². Suffisant pour détecter m² vs ha. */
function aireAnneauM2(anneau: readonly Pos[]): number {
  if (anneau.length < 4) return 0;
  const lat0 = rad(anneau.reduce((s, p) => s + (p[1] ?? 0), 0) / anneau.length);
  const kx = RAYON_TERRE_M * Math.cos(lat0);
  let s = 0;
  for (let i = 1; i < anneau.length; i++) {
    const [x1 = 0, y1 = 0] = anneau[i - 1]!;
    const [x2 = 0, y2 = 0] = anneau[i]!;
    s += rad(x1) * kx * rad(y2) * RAYON_TERRE_M - rad(x2) * kx * rad(y1) * RAYON_TERRE_M;
  }
  return Math.abs(s) / 2;
}

/** Polygones : anneau extérieur moins trous. */
export function airePolygonesM2(polygones: readonly (readonly (readonly Pos[])[])[]): number {
  let total = 0;
  for (const anneaux of polygones) {
    anneaux.forEach((anneau, i) => {
      total += (i === 0 ? 1 : -1) * aireAnneauM2(anneau);
    });
  }
  return total;
}

/** Parcourt toutes les positions d’une géométrie GeoJSON de profondeur quelconque. */
export function* positions(coords: unknown): Generator<Pos> {
  if (!Array.isArray(coords)) return;
  if (typeof coords[0] === 'number') {
    yield coords as Pos;
    return;
  }
  for (const c of coords) yield* positions(c);
}

export function empriseDe(coordsListe: Iterable<unknown>): Emprise | null {
  let o = Infinity;
  let s = Infinity;
  let e = -Infinity;
  let n = -Infinity;
  for (const coords of coordsListe) {
    for (const [lon = NaN, lat = NaN] of positions(coords)) {
      if (lon < o) o = lon;
      if (lon > e) e = lon;
      if (lat < s) s = lat;
      if (lat > n) n = lat;
    }
  }
  return Number.isFinite(o) ? [o, s, e, n] : null;
}
