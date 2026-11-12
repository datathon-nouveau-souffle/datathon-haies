// @vitest-environment jsdom
/** Navigation option B : un seul panneau, aria-expanded synchronisé, refermeture et retour du focus, pastille. */
import { describe, expect, it } from 'vitest';
import { creerNavigation, ENTREES } from '../../src/app/navigation';

const monter = () => {
  const changements: (string | null)[] = [];
  const nav = creerNavigation(id => changements.push(id));
  document.body.replaceChildren(nav.rail, nav.panneau);
  const entree = (id: string) => nav.rail.querySelector<HTMLButtonElement>(`button[data-panneau="${id}"]`)!;
  return { nav, entree, changements };
};

describe('navigation option B', () => {
  it('7 entrées : 5 en haut, Sources et Hors connexion en bas', () => {
    const { nav } = monter();
    expect(ENTREES).toHaveLength(7);
    expect(nav.rail.querySelectorAll('.rail-haut .rail-entree')).toHaveLength(5);
    expect([...nav.rail.querySelectorAll('.rail-bas .rail-entree')].map(b => b.textContent)).toEqual(['Sources', 'Hors connexion']);
  });

  it('un seul panneau ouvert ; aria-expanded et section visibles synchronisés', () => {
    const { nav, entree } = monter();
    nav.ouvrir('explorer');
    entree('cles').click();
    expect(nav.actif()).toBe('cles');
    expect(entree('cles').getAttribute('aria-expanded')).toBe('true');
    expect(entree('explorer').getAttribute('aria-expanded')).toBe('false');
    expect(nav.section('cles').hidden).toBe(false);
    expect(nav.section('explorer').hidden).toBe(true);
    expect(nav.panneau.querySelector('#titre-panneau')!.textContent).toBe('Haies clés');
  });

  it('recliquer l’entrée active referme et rend le focus à l’entrée du rail', () => {
    const { nav, entree, changements } = monter();
    entree('restaurer').click();
    entree('restaurer').click();
    expect(nav.actif()).toBeNull();
    expect(nav.panneau.hidden).toBe(true);
    expect(changements).toEqual(['restaurer', null]);
  });

  it('pastille de compte sur Ma sélection, masquée à 0', () => {
    const { nav, entree } = monter();
    const pastille = entree('selection').querySelector('.pastille') as HTMLElement;
    nav.compte(3);
    expect(pastille.hidden).toBe(false);
    expect(pastille.textContent).toBe('3');
    expect(entree('selection').getAttribute('aria-label')).toBe('Ma sélection (3)');
    nav.compte(0);
    expect(pastille.hidden).toBe(true);
  });

  it('feuille mobile : poignée Agrandir / Réduire, réinitialisée à la fermeture', () => {
    const { nav } = monter();
    nav.ouvrir('explorer');
    const poignee = nav.panneau.querySelector<HTMLButtonElement>('.poignee')!;
    poignee.click();
    expect(nav.panneau.classList.contains('plein')).toBe(true);
    expect(poignee.getAttribute('aria-label')).toBe('Réduire le panneau');
    nav.fermer(false);
    expect(nav.panneau.classList.contains('plein')).toBe(false);
  });
});
