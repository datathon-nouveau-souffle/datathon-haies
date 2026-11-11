import { el } from './dom';
import { onglets } from './onglets';

export function encadre(titre: string, ...contenu: Node[]): HTMLElement {
  return el('section', { class: 'lecture-encadre' }, el('h3', {}, titre), ...contenu);
}

export function question(titre: string, reponse: string): HTMLElement {
  return el('div', { class: 'lecture-question' }, el('h4', {}, titre), el('p', {}, reponse));
}

export function niveauxLecture(nom: string, publicContenu: Node, expert: Node): HTMLElement {
  const vue = onglets(nom, [
    { id: 'public', libelle: 'Grand public', contenu: publicContenu },
    { id: 'expert', libelle: 'Expert', contenu: expert },
  ]);
  vue.classList.add('niveaux-lecture');
  return vue;
}
