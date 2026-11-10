/**
 * Noms courts lisibles (« Haie 6271 ») : numéro final de l’identifiant technique `couche:numéro`.
 * L’identifiant complet reste la clé (données, URL, exports) et s’affiche en bas de fiche.
 * Sur le pilote, le numéro final est unique (15 520 tronçons d’une seule couche, contrôlé le 10/11/2026).
 */
export function numeroCourt(id: string): string | null {
  return /:(\d+)$/.exec(id)?.[1] ?? null;
}

export function nomCourt(id: string, prefixe = 'Haie'): string {
  const n = numeroCourt(id);
  return n === null ? id : `${prefixe} ${n}`;
}
