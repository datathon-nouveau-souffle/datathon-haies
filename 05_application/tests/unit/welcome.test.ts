import { describe, expect, it } from 'vitest';
import { mountWelcome } from '../../src/app/welcome';

describe('écran de démarrage', () => {
  it('remplace l’attente par le contenu et rend explicite l’absence de données', () => {
    const root = document.createElement('div');
    root.textContent = 'Chargement de l’application…';
    mountWelcome(root);
    expect(root.querySelector('main h1')?.textContent).toBe('Comprendre les connexions du bocage');
    expect(root.textContent).not.toContain('Chargement');
    expect(root.textContent).toContain('Aucune carte ni donnée d’analyse');
  });

  it('peut être remonté sans dupliquer l’écran ni toucher les éléments voisins', () => {
    const parent = document.createElement('div');
    const sibling = document.createElement('aside');
    sibling.textContent = 'Voisin conservé';
    const root = document.createElement('div');
    parent.append(sibling, root);
    mountWelcome(root);
    mountWelcome(root);
    expect(root.querySelectorAll('main')).toHaveLength(1);
    expect(parent.firstElementChild).toBe(sibling);
    expect(sibling.textContent).toBe('Voisin conservé');
  });
});
