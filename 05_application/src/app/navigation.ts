/**
 * Navigation option B : rail d’icônes (bureau) / barre d’onglets (mobile) et panneau unique.
 * Un seul panneau ouvert ; recliquer l’entrée active, ✕ ou Échap le referme et rend le focus à l’entrée du rail.
 * Ouvrir un panneau ne touche ni filtres, ni sélection, ni mises en évidence : seul le contenu visible change.
 */
import { el, svg } from '../shared/ui';

export type IdPanneau = 'explorer' | 'cles' | 'restaurer' | 'historique' | 'selection' | 'couches' | 'sources' | 'offline';

interface Entree {
  readonly id: IdPanneau;
  readonly libelle: string;
  /** Libellé court de la barre d’onglets mobile. */
  readonly court?: string;
  readonly titre: string;
  readonly sousTitre: string;
  readonly icone: string;
  readonly bas?: boolean;
}

/** Tracés repris des maquettes (icônes 24 × 24, trait 1,7). */
export const ENTREES: readonly Entree[] = [
  { id: 'explorer', libelle: 'Explorer', titre: 'Explorer', sousTitre: 'Rechercher un secteur, lire ses chiffres, filtrer la liste', icone: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zM15.5 15.5L20 20' },
  { id: 'cles', libelle: 'Haies clés', titre: 'Haies clés', sousTitre: 'Haies dont le retrait calculé sépare des bois', icone: 'M4 20h16M7 20v-5M12 20V8M17 20v-9' },
  { id: 'restaurer', libelle: 'Restaurer', titre: 'Restaurer', sousTitre: 'Liaisons candidates et scénarios isolés', icone: 'M9 15l6-6M10 6.5l1.5-1.5a4 4 0 0 1 5.7 5.7L15.5 12M14 17.5L12.5 19a4 4 0 0 1-5.7-5.7L8.5 12' },
  { id: 'historique', libelle: 'Historique', titre: 'Historique', sousTitre: 'Anciens clichés et différences par maille', icone: 'M12 3v18M4 5h5v14H4zM15 5h5v14h-5z' },
  { id: 'selection', libelle: 'Ma sélection', court: 'Sélection', titre: 'Ma sélection', sousTitre: 'Haies et scénarios retenus, export', icone: 'M7 4h10v16l-5-3.5L7 20z' },
  { id: 'couches', libelle: 'Couches', titre: 'Couches', sousTitre: 'Couches visibles, fond de carte', icone: 'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5' },
  { id: 'sources', libelle: 'Sources', titre: 'Sources', sousTitre: 'Provenance, licences et définitions', icone: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 11v6M12 7.5v.5', bas: true },
  { id: 'offline', libelle: 'Hors connexion', titre: 'Hors connexion', sousTitre: 'Copie locale des données', icone: 'M12 4v10M8 10l4 4 4-4M5 19h14', bas: true },
];

const icone = (d: string): SVGElement =>
  svg('svg', { viewBox: '0 0 24 24', width: '22', height: '22', 'aria-hidden': 'true', focusable: 'false', class: 'rail-icone' },
    svg('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));

export interface Navigation {
  readonly rail: HTMLElement;
  readonly panneau: HTMLElement;
  /** Corps défilant : y placer les sections (une par panneau) ou un état de chargement / d’erreur. */
  readonly corps: HTMLElement;
  section(id: IdPanneau): HTMLElement;
  ouvrir(id: IdPanneau, focus?: boolean): void;
  fermer(rendreFocus?: boolean): void;
  actif(): IdPanneau | null;
  /** Pastille de compte sur « Ma sélection » (0 : masquée). */
  compte(n: number): void;
  /** Mobile : feuille à mi-hauteur ou plein écran. */
  agrandir(plein: boolean): void;
}

export function creerNavigation(surChangement: (id: IdPanneau | null) => void = () => {}): Navigation {
  const titre = el('h2', { id: 'titre-panneau', class: 'panneau-titre', tabindex: '-1' });
  const sousTitre = el('p', { class: 'panneau-sous-titre' });
  const fermerBtn = el('button', { type: 'button', class: 'bouton-icone panneau-fermer', 'aria-label': 'Fermer le panneau' }, '✕');
  const poignee = el('button', { type: 'button', class: 'poignee', 'aria-label': 'Agrandir le panneau', 'aria-expanded': 'false', 'aria-controls': 'panneau' });
  const corps = el('div', { class: 'defilement' });
  const panneau = el('aside', { class: 'lateral', id: 'panneau', 'aria-labelledby': 'titre-panneau', tabindex: '-1', hidden: true },
    poignee,
    el('div', { class: 'panneau-entete' }, el('div', {}, titre, sousTitre), fermerBtn),
    corps,
  );
  const sections = new Map<IdPanneau, HTMLElement>(ENTREES.map(e => [e.id, el('div', { class: 'defilement-interne panneau-section', 'data-panneau': e.id, hidden: true })]));

  const boutons = new Map<IdPanneau, HTMLButtonElement>();
  const pastille = el('span', { class: 'pastille', hidden: true });
  for (const e of ENTREES) {
    const b = el('button', { type: 'button', class: 'rail-entree', 'data-panneau': e.id, 'aria-expanded': 'false', 'aria-controls': 'panneau' },
      icone(e.icone), el('span', { class: 'rail-libelle', 'data-court': e.court ?? e.libelle }, e.libelle));
    if (e.id === 'selection') b.append(pastille);
    boutons.set(e.id, b);
  }
  const plus = el('button', { type: 'button', class: 'rail-entree rail-plus', 'aria-expanded': 'false', 'aria-controls': 'menu-plus' },
    icone('M5 12h.5M12 12h.5M19 12h.5'), el('span', { class: 'rail-libelle' }, 'Plus'));
  const bas = el('div', { class: 'rail-bas', id: 'menu-plus' }, ...ENTREES.filter(e => e.bas).map(e => boutons.get(e.id)!));
  const rail = el('nav', { class: 'rail', 'aria-label': 'Navigation principale' },
    el('div', { class: 'rail-haut' }, ...ENTREES.filter(e => !e.bas).map(e => boutons.get(e.id)!)), plus, bas);

  let courant: IdPanneau | null = null;
  const fermerPlus = (): void => { plus.setAttribute('aria-expanded', 'false'); rail.classList.remove('plus-ouvert'); };

  const nav: Navigation = {
    rail, panneau, corps,
    section: id => sections.get(id)!,
    actif: () => courant,
    ouvrir(id, focus = false) {
      const e = ENTREES.find(x => x.id === id)!;
      courant = id;
      titre.textContent = e.titre;
      sousTitre.textContent = e.sousTitre;
      for (const [k, s] of sections) s.hidden = k !== id;
      for (const [k, b] of boutons) { b.setAttribute('aria-expanded', String(k === id)); b.classList.toggle('actif', k === id); }
      plus.classList.toggle('actif', Boolean(e.bas));
      panneau.hidden = false;
      fermerPlus();
      corps.scrollTop = 0;
      if (focus) titre.focus();
      surChangement(id);
    },
    fermer(rendreFocus = true) {
      const avant = courant;
      courant = null;
      if (avant) panneau.dataset['dernier'] = avant;
      panneau.hidden = true;
      for (const b of boutons.values()) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('actif'); }
      plus.classList.remove('actif');
      nav.agrandir(false);
      if (rendreFocus && avant) {
        const b = boutons.get(avant)!;
        (b.offsetParent ? b : plus).focus();
      }
      surChangement(null);
    },
    compte(n) {
      pastille.hidden = n === 0;
      pastille.textContent = String(n);
      boutons.get('selection')!.setAttribute('aria-label', n ? `Ma sélection (${n})` : 'Ma sélection');
    },
    agrandir(plein) {
      panneau.classList.toggle('plein', plein);
      poignee.setAttribute('aria-expanded', String(plein));
      poignee.setAttribute('aria-label', plein ? 'Réduire le panneau' : 'Agrandir le panneau');
    },
  };
  // Les sections vivent dans le corps ; un état de chargement/erreur les remplace temporairement (voir coquille).
  corps.append(...sections.values());

  for (const [id, b] of boutons) b.addEventListener('click', () => (courant === id ? nav.fermer() : nav.ouvrir(id)));
  plus.addEventListener('click', () => {
    const ouvert = plus.getAttribute('aria-expanded') !== 'true';
    plus.setAttribute('aria-expanded', String(ouvert));
    rail.classList.toggle('plus-ouvert', ouvert);
    if (ouvert) bas.querySelector<HTMLButtonElement>('button')?.focus();
  });
  fermerBtn.addEventListener('click', () => nav.fermer());
  poignee.addEventListener('click', () => nav.agrandir(!panneau.classList.contains('plein')));
  // ↑/↓ circulent entre les entrées visibles (boucle), Origine/Fin aux extrémités.
  rail.addEventListener('keydown', ev => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) return;
    const visibles = [...rail.querySelectorAll<HTMLButtonElement>('button.rail-entree')].filter(b => b.offsetParent !== null);
    const i = visibles.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    ev.preventDefault();
    const n = visibles.length;
    const j = ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : (i + (ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? 1 : -1) + n) % n;
    visibles[j]!.focus();
  });
  rail.addEventListener('keydown', ev => { if (ev.key === 'Escape' && rail.classList.contains('plus-ouvert')) { ev.preventDefault(); fermerPlus(); plus.focus(); } });
  return nav;
}
