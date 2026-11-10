import type { FichierSensibilite } from '../contracts/sensibilite';
import type { Troncon } from '../contracts/v0_2';
import { controleComparaison } from './sensibilite';

const objet = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const texte = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const entier = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const reel = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const hash = (v: unknown): boolean => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const proche = (a: number | null, b: number | null): boolean => a === null || b === null ? a === b : Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/** Le premier échec identifie la règle refusée ; le cœur du paquet reste utilisable. */
export function verifierSensibilite(brut: unknown, troncons: ReadonlyMap<string, Troncon>, millesime: number): string | null {
  if (!objet(brut) || brut['schema_version'] !== '1.0') return 'Version de sensibilité attendue : 1.0.';
  if (typeof brut['fictif'] !== 'boolean' || brut['millesime'] !== 2016 || millesime !== 2016 ||
      brut['metric_id'] !== 'influence_paires_bois_v1' || brut['unite'] !== 'pourcent_paires_reference') return 'Méthode, millésime ou signalement fictif incompatibles avec D03.';
  if (!hash(brut['paquet_parametres_hash']) || !texte(brut['reference_id'])) return 'Référence ou empreinte du paquet absente.';
  const prov = brut['provenance'];
  if (!objet(prov) || !texte(prov['producteur']) || !hash(prov['entree_sha256']) || !texte(prov['regle_raccord'])) return 'Provenance, empreinte d’entrée ou règle de raccord manquante.';
  const variantes = brut['variantes'];
  if (!Array.isArray(variantes) || !variantes.length) return 'Une variante de référence est obligatoire.';
  const ids = new Set<string>(), tolerances = new Set<number>();
  const catalogue = new Set([...troncons].filter(([, t]) => t.properties.nature === 'haie' && t.properties.etat === 'existant').map(([id]) => id));
  for (const v of variantes) {
    if (!objet(v) || !texte(v['variante_id']) || ids.has(v['variante_id'])) return 'Identifiant de variante manquant ou dupliqué.';
    ids.add(v['variante_id']);
    const t = v['tolerance_m'];
    if (!reel(t) || ![0, 1, 2, 5, 10].includes(t) || tolerances.has(t)) return 'Tolérance D03 inconnue ou dupliquée.';
    tolerances.add(t);
    const r = v['reference_paires'];
    if (!(r === null || entier(r))) return 'Nombre de paires reliées attendu : entier positif ou nul, ou null.';
    if (!Array.isArray(v['valeurs'])) return 'Valeurs de variante manquantes.';
    const vus = new Set<string>();
    const valeurs: { n: number; rang: number }[] = [];
    for (const x of v['valeurs']) {
      if (!objet(x) || !texte(x['source_uid']) || vus.has(x['source_uid']) || !catalogue.has(x['source_uid'])) return 'Identifiant de haie absent du catalogue, dupliqué ou incompatible.';
      vus.add(x['source_uid']);
      const n = x['paires_perdues'], valeur = x['valeur'], rang = x['rang'];
      if (!(n === null || entier(n)) || !(valeur === null || reel(valeur)) || !(rang === null || entier(rang) && rang >= 1)) return 'Paires, valeur ou rang de type incorrect (clé absente ≠ null).';
      if (r === null && n !== null || n !== null && r !== null && n > r) return 'Paires perdues incompatibles avec le dénominateur.';
      const attendue = r !== null && r > 0 && n !== null ? 100 * n / r : null;
      if (!proche(valeur, attendue) || (valeur === null) !== (rang === null)) return 'Valeur différente de 100 × paires perdues / paires reliées, ou rang sans valeur.';
      if (n !== null && rang !== null) valeurs.push({ n, rang });
    }
    if (vus.size !== catalogue.size) return 'Univers incomplet : chaque haie existante doit figurer, avec null si non calculée.';
    const denses = [...new Set(valeurs.map(x => x.n))].sort((a, b) => b - a);
    const rangParValeur = new Map(denses.map((n, i) => [n, i + 1]));
    if (valeurs.some(x => x.rang !== rangParValeur.get(x.n))) return 'Rangs denses incohérents avec les paires perdues.';
    const c = v['comparaison'];
    if (!objet(c) || ![c['jaccard'], c['spearman']].every(x => x === null || reel(x))) return 'Comparaisons précalculées manquantes.';
  }
  const f = brut as unknown as FichierSensibilite;
  const ref = f.variantes.find(v => v.variante_id === f.reference_id);
  if (!ref || ref.tolerance_m !== 0) return 'La référence doit désigner la variante à 0 m.';
  for (const v of f.variantes) {
    const attendu = controleComparaison(ref, v);
    if (!proche(v.comparaison.jaccard, attendu.jaccard) || !proche(v.comparaison.spearman, attendu.spearman)) return 'Jaccard ou Spearman différent des valeurs sources alignées par identifiant.';
    for (const [cle, seuil] of [['jaccard', 0.8], ['spearman', 0.9]] as const) {
      const fourni = v.comparaison[cle], calcule = attendu[cle];
      if (fourni !== null && calcule !== null && (fourni >= seuil) !== (calcule >= seuil)) return 'Un écart numérique change le franchissement du seuil D03.';
    }
  }
  return null;
}
