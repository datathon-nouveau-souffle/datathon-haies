/** Forme GeoJSON avant tout parcours ou rendu. Pas de réparation ni de calcul topologique. */
export function structureGeometrique(type: unknown, coordinates: unknown): boolean {
  const position = (v: unknown): v is number[] => Array.isArray(v) && v.length >= 2 && v.length <= 3 && v.every(n => typeof n === 'number' && Number.isFinite(n));
  const liste = (v: unknown, minimum: number, enfant: (x: unknown) => boolean): v is unknown[] => Array.isArray(v) && v.length >= minimum && v.every(enfant);
  const ligne = (v: unknown): boolean => liste(v, 2, position);
  const anneau = (v: unknown): boolean => {
    if (!liste(v, 4, position)) return false;
    const debut = v[0] as number[], fin = v[v.length - 1] as number[];
    return debut.length === fin.length && debut.every((n, i) => n === fin[i]);
  };
  const polygone = (v: unknown): boolean => liste(v, 1, anneau);
  switch (type) {
    case 'LineString': return ligne(coordinates);
    case 'MultiLineString': return liste(coordinates, 1, ligne);
    case 'Polygon': return polygone(coordinates);
    case 'MultiPolygon': return liste(coordinates, 1, polygone);
    default: return false;
  }
}
