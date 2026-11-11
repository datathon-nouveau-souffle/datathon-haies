/** Panneau, légende, tableau et états (chargement, vide, erreur). Aucun ne connaît une formule d’indicateur. */
import { el, svg } from './dom';

export function panneau(titre: string, ...contenu: Node[]): HTMLElement {
  return el('section', { class: 'panneau', 'aria-label': titre }, el('h2', {}, titre), ...contenu);
}

// ── Légende ──────────────────────────────────────────────────────────────
export type MotifLegende = 'haie' | 'bois' | 'candidat' | 'chemin' | 'eau' | 'route' | 'communes';

export interface EntreeLegende {
  readonly motif: MotifLegende;
  readonly libelle: string;
  /** Couche absente du paquet : affichée comme indisponible, pas masquée. */
  readonly disponible?: boolean;
  readonly raisonIndisponible?: string;
  /** Rend l’entrée activable dans une légende de carte. */
  readonly surClic?: () => void;
  readonly active?: boolean;
}

/** Échantillon dessiné : épaisseur et tirets différencient les couches, la couleur n’est qu’un appui. */
export function echantillon(motif: MotifLegende): SVGElement {
  const traits: Record<Exclude<MotifLegende, 'bois' | 'eau'>, Record<string, string>> = {
    communes: { stroke: 'var(--map-chemin)', 'stroke-width': '2', 'stroke-dasharray': '8 5' },
    route: { stroke: 'var(--map-chemin)', 'stroke-width': '1.5' },
    haie: { stroke: 'var(--map-haie)', 'stroke-width': '3' },
    candidat: { stroke: 'var(--map-candidat)', 'stroke-width': '3', 'stroke-dasharray': '5 3' },
    chemin: { stroke: 'var(--map-chemin)', 'stroke-width': '2', 'stroke-dasharray': '1.5 3', 'stroke-linecap': 'round' },
  };
  const forme =
    motif === 'bois'
      ? svg('rect', { x: '3', y: '2', width: '22', height: '12', rx: '2', fill: 'var(--map-bois)', stroke: 'var(--map-bois-contour)', 'stroke-width': '1' })
      : motif === 'eau'
        ? svg('path', { d: 'M2 9 q4 -5 8 0 t8 0 t8 0', fill: 'none', stroke: 'var(--color-water)', 'stroke-width': '2' })
        : svg('line', { x1: '2', y1: '8', x2: '26', y2: '8', ...traits[motif] });
  return svg('svg', { width: '28', height: '16', viewBox: '0 0 28 16', 'aria-hidden': 'true', focusable: 'false' }, forme);
}

export function legende(titre: string, entrees: readonly EntreeLegende[]): HTMLElement {
  const ul = el('ul', { class: 'legende', 'aria-label': titre });
  for (const e of entrees) {
    const indispo = e.disponible === false;
    const contenu = [echantillon(e.motif), indispo ? `${e.libelle} (${e.raisonIndisponible ?? 'indisponible'})` : e.libelle] as Node[];
    const element = e.surClic && !indispo
      ? el('button', { type: 'button', class: `legende-action${e.active ? ' actif' : ''}`, 'aria-pressed': String(Boolean(e.active)), 'aria-label': `${e.active ? 'Masquer' : 'Afficher'} ${e.libelle}` }, ...contenu)
      : el('span', {}, ...contenu);
    if (e.surClic && !indispo) element.addEventListener('click', e.surClic);
    ul.append(el('li', { class: indispo ? 'indisponible' : undefined }, element));
  }
  return ul;
}

// ── Tableau ──────────────────────────────────────────────────────────────
export interface Colonne<L> {
  readonly titre: string;
  readonly valeur: (ligne: L) => string | null;
  readonly numerique?: boolean;
  /** En-tête de ligne (th scope=row). */
  readonly entete?: boolean;
  /** Contenu interactif de la cellule (ex. bouton) ; `valeur` reste le texte de référence. */
  readonly rendu?: (ligne: L) => Node;
}

/** `null` s’affiche « non calculé », jamais 0 ni vide. */
export const LIBELLE_ABSENT = 'non calculé';

export function tableau<L>(legendeTableau: string, colonnes: readonly Colonne<L>[], lignes: readonly L[], vide?: Node): HTMLElement {
  if (lignes.length === 0 && vide) return vide as HTMLElement;
  const table = el('table', { class: 'tableau' }, el('caption', {}, legendeTableau));
  const tr = el('tr');
  for (const c of colonnes) tr.append(el('th', { scope: 'col', class: c.numerique ? 'nombre' : undefined }, c.titre));
  table.createTHead().append(tr);
  const corps = table.createTBody();
  for (const l of lignes) {
    const ligne = el('tr');
    for (const c of colonnes) {
      const v = c.valeur(l);
      const classe = [c.numerique ? 'nombre' : '', v === null ? 'valeur-absente' : ''].filter(Boolean).join(' ') || undefined;
      ligne.append(el(c.entete ? 'th' : 'td', { class: classe, scope: c.entete ? 'row' : undefined, translate: c.entete ? 'no' : undefined }, c.rendu ? c.rendu(l) : v ?? LIBELLE_ABSENT));
    }
    corps.append(ligne);
  }
  return el('div', { class: 'tableau-conteneur' }, table);
}

// ── États ────────────────────────────────────────────────────────────────
function icone(type: 'info' | 'alerte'): SVGElement {
  const formes =
    type === 'alerte'
      ? [svg('path', { d: 'M8 1.5 15 14H1z', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linejoin': 'round' }), svg('path', { d: 'M8 6v4M8 11.5v.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })]
      : [svg('circle', { cx: '8', cy: '8', r: '6.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }), svg('path', { d: 'M8 7v4M8 4.5v.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })];
  return svg('svg', { class: 'etat-icone', width: '16', height: '16', viewBox: '0 0 16 16', 'aria-hidden': 'true', focusable: 'false' }, ...formes);
}

export interface OptionsEtat {
  readonly titre: string;
  readonly message: string;
  /** Action possible : l’état indique toujours quoi faire. */
  readonly action?: HTMLButtonElement | HTMLAnchorElement | undefined;
}

export function etatVide(o: OptionsEtat): HTMLElement {
  return el('div', { class: 'etat etat--vide' }, el('h3', {}, icone('info'), o.titre), el('p', {}, o.message), o.action ? el('p', {}, o.action) : null);
}

export function etatErreur(o: OptionsEtat): HTMLElement {
  return el('div', { class: 'etat etat--erreur', role: 'alert' }, el('h3', {}, icone('alerte'), o.titre), el('p', {}, o.message), o.action ? el('p', {}, o.action) : null);
}

export function etatChargement(message = 'Chargement des données…'): HTMLElement {
  return el('div', { class: 'etat etat--chargement', role: 'status', 'aria-live': 'polite' }, el('p', {}, message));
}

export function banniereFictive(texte: string): HTMLElement {
  return el('p', { class: 'banniere-fictive', role: 'note' }, texte);
}
