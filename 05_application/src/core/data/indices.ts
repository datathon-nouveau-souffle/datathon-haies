export const LIBELLE_INDICE = 'Indice bocager relatif au pilote 2016';
const FORMAT_SCORE = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export function formaterScore(score: number): string { return FORMAT_SCORE.format(score); }

export interface ValeurIndice { id: string; score: number | null; score_propre: number | null; score_voisinage: number | null; score_combine: number | null; nombre_voisins: number; voisins_ids?: string[]; effet_voisinage?: number | null; scores: Record<string, number | null>; contributions: Record<string, number | null>; couverture: number; raison_absence: string | null; contexte: {distance_eau_m: number; contacts_routes_xy: number; part_inventaire_humide: number} }
export interface Indice { version: string; millesime: number; rayon_m: number; poids: Record<string, number>; limite: string; reseau: { poids_propre: number; poids_voisinage: number }; normalisation: { minimum: number | null; maximum: number | null; diagnostic?: string | null }; valeurs: ValeurIndice[] }

const nombreFini = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const scoreValide = (n: unknown): n is number | null => n === null || (nombreFini(n) && n >= 0 && n <= 1 + 1e-9);
const objet = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const identifiantValide = (id: unknown): id is string => typeof id === 'string' && id.length > 0;

function lireScores(valeurs: unknown): Map<string, number | null> {
  if (!Array.isArray(valeurs)) throw new Error('Liste des scores invalide');
  const scores = new Map<string, number | null>();
  for (const ligne of valeurs) {
    if (!Array.isArray(ligne) || ligne.length !== 2 || !identifiantValide(ligne[0]) || !scoreValide(ligne[1]) || scores.has(ligne[0])) {
      throw new Error('Identifiant ou score invalide dans l’indice');
    }
    scores.set(ligne[0], ligne[1]);
  }
  return scores;
}

function validerIndice(p: unknown): Indice {
  if (!objet(p) || typeof p.version !== 'string' || p.millesime !== 2016 || typeof p.limite !== 'string'
    || !nombreFini(p.rayon_m) || p.rayon_m <= 0 || !objet(p.poids) || !Object.values(p.poids).every(nombreFini)
    || !objet(p.reseau) || !nombreFini(p.reseau.poids_propre) || !nombreFini(p.reseau.poids_voisinage)
    || !objet(p.normalisation) || !scoreValide(p.normalisation.minimum) || !scoreValide(p.normalisation.maximum)
    || !Array.isArray(p.valeurs)) throw new Error('Métadonnées de l’indice invalides');
  const ids = new Set<string>();
  for (const v of p.valeurs) {
    if (!objet(v) || !identifiantValide(v.id) || ids.has(v.id)
      || ![v.score, v.score_propre, v.score_voisinage, v.score_combine, v.couverture].every(scoreValide)
      || !nombreFini(v.nombre_voisins) || !Array.isArray(v.voisins_ids) || !v.voisins_ids.every(identifiantValide)
      || (v.raison_absence !== null && typeof v.raison_absence !== 'string')
      || !objet(v.scores) || !Object.values(v.scores).every(scoreValide)
      || !objet(v.contributions) || !Object.values(v.contributions).every(scoreValide)
      || !objet(v.contexte) || !['distance_eau_m', 'contacts_routes_xy', 'part_inventaire_humide'].every(k => nombreFini((v.contexte as Record<string, unknown>)[k]))) {
      throw new Error('Valeur détaillée invalide dans l’indice');
    }
    ids.add(v.id);
  }
  return p as unknown as Indice;
}

async function lireFichier(nom: string): Promise<unknown> {
  const r = await fetch(`${import.meta.env.BASE_URL}data/${nom}`, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Indice absent');
  return r.json();
}

let chargement: Promise<Indice> | undefined;
export function chargerIndice(): Promise<Indice> {
  chargement ??= lireFichier('indices-contexte.json').then(validerIndice)
    .catch(e => { chargement = undefined; throw e; });
  return chargement;
}

let cache: Promise<Map<string, number | null>> | undefined;
export function chargerScores(): Promise<Map<string, number | null>> {
  cache ??= lireFichier('indices-scores.json').then(lireScores);
  return cache;
}

export const reessaisScores = new EventTarget();
reessaisScores.addEventListener('retry', () => { cache = undefined; });
export const CLASSES_SCORE = [
  {nom:'Très faible',intervalle:'0 ≤ score < 1/6 (≈ 0,167)',couleur:'#c51b3a'},
  {nom:'Faible',intervalle:'1/6 ≤ score < 2/6 (≈ 0,333)',couleur:'#e46b16'},
  {nom:'Modéré',intervalle:'2/6 ≤ score < 3/6 (0,500)',couleur:'#d9ae00'},
  {nom:'Intermédiaire',intervalle:'3/6 ≤ score < 4/6 (≈ 0,667)',couleur:'#91b746'},
  {nom:'Élevé',intervalle:'4/6 ≤ score < 5/6 (≈ 0,833)',couleur:'#27894a'},
  {nom:'Très élevé',intervalle:'5/6 ≤ score ≤ 1',couleur:'#006b43'},
  {nom:'Non calculé',intervalle:'Valeur absente',couleur:'#808890'},
];
export const classesActives = new Set(CLASSES_SCORE.map((_,i)=>i));
export const changementsScores = new EventTarget();
export function classeScore(s: number | null | undefined): number {return s == null ? 6 : Math.max(0,Math.min(5,Math.floor(s*6)));}
export function scoreVisible(s: number | null | undefined): boolean {return classesActives.has(classeScore(s));}
export function couleurScore(score: number | null | undefined): string {
  return CLASSES_SCORE[classeScore(score)]!.couleur;
}
