const objet = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const entier = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const hash = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
export function verifierRestaurations(v: unknown, millesime: number): string | null {
  if (!objet(v) || v['schema_version'] !== '1.0' || typeof v['fictif'] !== 'boolean' || v['millesime'] !== millesime ||
      v['metric_id'] !== 'paires_bois_reliees_v1' || v['unite'] !== 'paires_bois' || !entier(v['reference_paires']) ||
      !hash(v['paquet_parametres_hash']) || !hash(v['candidats_parametres_hash']) || !objet(v['parametres']) ||
      !hash(v['parametres']['parametres_hash']) || v['parametres']['tolerance_raccord_m'] !== 0 || !Array.isArray(v['scenarios']))
    return 'En-tête de restaurations 1.0 invalide (métrique, référence, millésime, paramètres).';
  const ids = new Set(), candidats = new Set();
  for (const s of v['scenarios']) {
    if (!objet(s) || typeof s['id'] !== 'string' || !s['id'].trim() || typeof s['candidat_id'] !== 'string' || !s['candidat_id'].trim() ||
        ids.has(s['id']) || candidats.has(s['candidat_id']) || s['statut'] !== 'calcule' || !entier(s['gain_paires']) ||
        !entier(s['paires_apres']) || s['paires_apres'] !== v['reference_paires'] + s['gain_paires'] ||
        typeof s['longueur_m'] !== 'number' || !Number.isFinite(s['longueur_m']) || s['longueur_m'] <= 0)
      return 'Scénario invalide : identifiant dupliqué, gain ou valeur après incohérents.';
    ids.add(s['id']); candidats.add(s['candidat_id']);
  }
  return null;
}
