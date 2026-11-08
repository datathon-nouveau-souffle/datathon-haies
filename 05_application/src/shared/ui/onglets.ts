/**
 * Onglets accessibles (motif APG « tabs ») : tabindex mobile, flèches gauche/droite, Début/Fin,
 * activation automatique. Chaque panneau est relié à son onglet par aria-labelledby.
 */
import { el, idUnique } from './dom';

export interface Onglet {
  readonly id: string;
  readonly libelle: string;
  readonly contenu: Node;
}

export function onglets(nomGroupe: string, liste: readonly Onglet[], actif = liste[0]?.id, surChangement?: (id: string) => void): HTMLDivElement {
  const base = idUnique('onglets');
  const tablist = el('div', { role: 'tablist', 'aria-label': nomGroupe });
  const racine = el('div', { class: 'onglets' }, tablist);
  const boutons: HTMLButtonElement[] = [];
  const panneaux: HTMLDivElement[] = [];

  const activer = (index: number, focus: boolean): void => {
    boutons.forEach((b, i) => {
      const choisi = i === index;
      b.setAttribute('aria-selected', String(choisi));
      b.tabIndex = choisi ? 0 : -1;
      panneaux[i]!.hidden = !choisi;
    });
    if (focus) boutons[index]!.focus();
    const o = liste[index];
    if (o) surChangement?.(o.id);
  };

  liste.forEach((o, i) => {
    const idOnglet = `${base}-${o.id}`;
    const b = el('button', { type: 'button', role: 'tab', id: idOnglet, 'aria-controls': `${idOnglet}-panneau` }, o.libelle);
    b.addEventListener('click', () => activer(i, false));
    b.addEventListener('keydown', e => {
      const n = liste.length;
      const cible = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
      if (cible === null) return;
      e.preventDefault();
      activer(cible, true);
    });
    boutons.push(b);
    tablist.append(b);
    const p = el('div', { role: 'tabpanel', id: `${idOnglet}-panneau`, 'aria-labelledby': idOnglet, tabindex: '0' }, o.contenu);
    panneaux.push(p);
    racine.append(p);
  });
  const indexActif = Math.max(0, liste.findIndex(o => o.id === actif));
  boutons.forEach((b, i) => {
    b.setAttribute('aria-selected', String(i === indexActif));
    b.tabIndex = i === indexActif ? 0 : -1;
    panneaux[i]!.hidden = i !== indexActif;
  });
  return racine;
}
