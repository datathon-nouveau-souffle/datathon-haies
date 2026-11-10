/**
 * A2 — Filtres par plage avec histogramme (longueur, influence). Histogramme SVG de 44 px, curseur double
 * fait de deux curseurs natifs (flèches, Origine/Fin au clavier). Les bornes s’alignent sur les classes affichées.
 * Les champs numériques de « Longueur et ordre des résultats » restent l’alternative au clavier exacte.
 */
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Filtres } from '../../core/state/etat';
import { indexPriorites } from '../../core/data/priorites';
import { el, svg } from '../../shared/ui';

interface Classe { readonly bas: number; readonly haut: number; readonly libelle: string }

const LONGUEURS: readonly Classe[] = [
  ...Array.from({ length: 10 }, (_, i) => ({ bas: i * 50, haut: i * 50 + 50, libelle: `${i * 50}–${i * 50 + 50} m` })),
  { bas: 500, haut: Number.POSITIVE_INFINITY, libelle: '> 500 m' },
];
const influences = (max: number): Classe[] => [
  { bas: 0, haut: 0, libelle: '0' }, { bas: 1, haut: 5, libelle: '1–5' }, { bas: 6, haut: 10, libelle: '6–10' }, { bas: 11, haut: 20, libelle: '11–20' },
  { bas: 21, haut: 50, libelle: '21–50' }, { bas: 51, haut: 100, libelle: '51–100' }, { bas: 101, haut: 200, libelle: '101–200' }, { bas: 201, haut: Math.max(201, max), libelle: `201–${Math.max(201, max)}` },
];

/**
 * Comptes par classe. `inclusif` : bornes incluses des deux côtés (entiers, influence) ;
 * sinon [bas, haut[ avec la dernière classe ouverte (longueurs).
 */
export function histogramme(valeurs: readonly number[], classes: readonly Classe[], inclusif: boolean): number[] {
  const n = classes.map(() => 0);
  const dernier = classes.length - 1;
  for (const v of valeurs) {
    const i = classes.findIndex((c, k) => inclusif ? v >= c.bas && v <= c.haut : v >= c.bas && (v < c.haut || k === dernier));
    if (i >= 0) n[i]!++;
  }
  return n;
}

function bloc(o: {
  titre: string; nom: string; classes: readonly Classe[]; comptes: readonly number[]; debut: number; fin: number;
  /** Indice d’une barre coupée (dominante), dessinée pleine hauteur avec sa valeur en clair. */
  coupee?: number; note?: string; unite: string;
  changer: (debut: number, fin: number) => void;
}): HTMLElement {
  const n = o.classes.length;
  const echelle = Math.max(1, ...o.comptes.filter((_, i) => i !== o.coupee));
  const l = 300, h = 44, pas = l / n;
  const barres = o.comptes.map((c, i) => {
    const haut = i === o.coupee ? h : Math.max(c > 0 ? 2 : 0, Math.round((c / echelle) * h));
    const dans = i >= o.debut && i <= o.fin;
    const info = svg('title', {});
    info.textContent = `${o.classes[i]!.libelle} : ${c.toLocaleString('fr-FR')} haies`;
    return svg('rect', { x: String(i * pas + 1), y: String(h - haut), width: String(pas - 2), height: String(haut), fill: dans ? 'var(--color-accent)' : 'var(--color-border)', ...(i === o.coupee ? { 'stroke-dasharray': '3 2', stroke: 'var(--color-surface)', 'stroke-width': '2' } : {}) }, info);
  });
  const graphique = svg('svg', { class: 'histogramme', viewBox: `0 0 ${l} ${h}`, preserveAspectRatio: 'none', role: 'img', 'aria-label': `Histogramme ${o.titre.toLowerCase()} : ${o.classes.map((c, i) => `${c.libelle} ${o.comptes[i]}`).join(', ')}` }, ...barres);
  const curseur = (lequel: 'debut' | 'fin'): HTMLInputElement => {
    const i = el('input', { type: 'range', min: '0', max: String(n - 1), step: '1', 'aria-label': `${o.titre} : ${lequel === 'debut' ? 'classe minimale' : 'classe maximale'}` });
    i.value = String(lequel === 'debut' ? o.debut : o.fin);
    i.setAttribute('aria-valuetext', o.classes[Number(i.value)]!.libelle);
    return i;
  };
  const de = curseur('debut'), a = curseur('fin');
  const appliquer = (source: HTMLInputElement): void => {
    let d = Number(de.value), f = Number(a.value);
    if (d > f) { if (source === de) f = d; else d = f; }
    o.changer(d, f);
  };
  de.addEventListener('change', () => appliquer(de));
  a.addEventListener('change', () => appliquer(a));
  const resume = o.debut === 0 && o.fin === n - 1 ? 'toutes les classes' : `${o.classes[o.debut]!.libelle} à ${o.classes[o.fin]!.libelle}${o.unite}`;
  return el('div', { class: 'plage', 'data-plage': o.nom },
    el('p', { class: 'plage-titre' }, o.titre, el('span', { class: 'plage-resume' }, ` — ${resume}`)),
    graphique,
    el('div', { class: 'double-curseur' }, de, a),
    el('div', { class: 'plage-bornes', 'aria-hidden': 'true' }, el('span', {}, o.classes[0]!.libelle), el('span', {}, o.classes[n - 1]!.libelle)),
    ...(o.note ? [el('p', { class: 'aide' }, o.note)] : []));
}

export function filtresPlages(p: PaquetDonnees, f: Filtres, changer: (f: Partial<Filtres>) => void): HTMLElement {
  const haies = p.troncons.filter(t => t.properties.etat === 'existant');
  const longueurs = haies.map(t => t.properties.longueur_m);
  const cLong = histogramme(longueurs, LONGUEURS, false);
  const indexL = (v: number | null, defaut: number): number => v === null ? defaut : Math.max(0, LONGUEURS.findIndex(c => c.bas >= v) === -1 ? LONGUEURS.length - 1 : LONGUEURS.findIndex(c => c.bas >= v));
  const finL = f.longueurMax === null ? LONGUEURS.length - 1 : Math.max(0, LONGUEURS.findIndex(c => c.haut >= f.longueurMax!));
  const contenu = el('section', { class: 'filtres-plages', 'aria-labelledby': 'titre-plages' }, el('h3', { id: 'titre-plages' }, 'Filtrer par plage'),
    bloc({ titre: 'Longueur', nom: 'longueur', classes: LONGUEURS, comptes: cLong, debut: indexL(f.longueurMin, 0), fin: finL, unite: '',
      changer: (d, fi) => changer({ longueurMin: d === 0 ? null : LONGUEURS[d]!.bas, longueurMax: fi === LONGUEURS.length - 1 ? null : LONGUEURS[fi]!.haut }) }));
  const prio = indexPriorites(p);
  if (prio) {
    const valeurs = haies.map(t => prio.parId.get(t.properties.id)?.paires_perdues).filter((v): v is number => v !== undefined);
    const max = Math.max(1, ...valeurs);
    const classes = influences(max);
    const comptes = histogramme(valeurs, classes, true);
    const zero = comptes[0] ?? 0;
    const debut = f.influenceMin === null ? 0 : Math.max(0, classes.findIndex(c => c.bas >= f.influenceMin!));
    const fin = f.influenceMax === null ? classes.length - 1 : Math.max(0, classes.findIndex(c => c.haut >= f.influenceMax!));
    const nonCalcules = haies.length - valeurs.length;
    contenu.append(bloc({ titre: 'Paires de bois séparées', nom: 'influence', classes, comptes, debut, fin, coupee: 0, unite: ' paires',
      note: `Barre « 0 » coupée : ${zero.toLocaleString('fr-FR')} haies (${Math.round((100 * zero) / Math.max(1, valeurs.length))} %) ; les autres barres ont leur propre échelle. 0 ne veut pas dire « sans intérêt ».${nonCalcules ? ` ${nonCalcules.toLocaleString('fr-FR')} haies non calculées, exclues dès qu’une plage est choisie.` : ''}`,
      changer: (d, fi) => changer({ influenceMin: d === 0 ? null : classes[d]!.bas, influenceMax: fi === classes.length - 1 ? null : classes[fi]!.haut }) }));
  }
  const borne = (min: number | null, max: number | null, u: string): string => min === null ? `≤ ${max}${u}` : max === null ? `≥ ${min}${u}` : `${min}–${max}${u}`;
  const puces: HTMLElement[] = [];
  if (f.longueurMin !== null || f.longueurMax !== null) puces.push(puceFiltre(`Longueur ${borne(f.longueurMin, f.longueurMax, ' m')}`, () => changer({ longueurMin: null, longueurMax: null })));
  if (f.influenceMin !== null || f.influenceMax !== null) puces.push(puceFiltre(`Paires séparées ${borne(f.influenceMin, f.influenceMax, '')}`, () => changer({ influenceMin: null, influenceMax: null })));
  if (puces.length) contenu.append(el('div', { class: 'puces-filtres' }, ...puces));
  return contenu;
}

function puceFiltre(libelle: string, retirer: () => void): HTMLElement {
  const b = el('button', { type: 'button', class: 'puce puce-filtre', 'aria-label': `Retirer le filtre ${libelle}` }, libelle, el('span', { class: 'puce-x', 'aria-hidden': 'true' }, '✕'));
  b.addEventListener('click', retirer);
  return b;
}
