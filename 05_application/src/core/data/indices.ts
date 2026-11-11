export interface ScoreHaie { id: string; score: number | null }
let cache: Promise<Map<string, number | null>> | undefined;
export function chargerScores(): Promise<Map<string, number | null>> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/indices-contexte.json`).then(async r => {
    if (!r.ok) throw new Error('Scores indisponibles');
    const p = await r.json() as { valeurs: ScoreHaie[] };
    return new Map(p.valeurs.map(v => [v.id, v.score]));
  }).catch(e => {cache = undefined; throw e;});
  return cache;
}
export const CLASSES_SCORE = [
  {nom:'Très faible',intervalle:'0 ≤ score < 1/6 (≈ 0,167)',couleur:'#c51b3a'},
  {nom:'Faible',intervalle:'1/6 ≤ score < 2/6 (≈ 0,333)',couleur:'#f06b24'},
  {nom:'Modéré',intervalle:'2/6 ≤ score < 3/6 (0,500)',couleur:'#eabf16'},
  {nom:'Intermédiaire',intervalle:'3/6 ≤ score < 4/6 (≈ 0,667)',couleur:'#a4ca38'},
  {nom:'Élevé',intervalle:'4/6 ≤ score < 5/6 (≈ 0,833)',couleur:'#39a65a'},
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
