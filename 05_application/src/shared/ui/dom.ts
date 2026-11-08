/** Création d’éléments sans innerHTML : tout texte passe par textContent (pas d’injection depuis les données). */
type Attributs = Readonly<Record<string, string | boolean | undefined>>;
type Enfant = Node | string | null | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attributs: Attributs = {}, ...enfants: Enfant[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [nom, valeur] of Object.entries(attributs)) {
    if (valeur === undefined || valeur === false) continue;
    if (nom === 'class') e.className = String(valeur);
    else e.setAttribute(nom, valeur === true ? '' : valeur);
  }
  for (const enfant of enfants) if (enfant !== null && enfant !== undefined && enfant !== false) e.append(enfant);
  return e;
}

let compteur = 0;
/** Identifiant unique pour relier libellés et contrôles. */
export const idUnique = (prefixe: string): string => `${prefixe}-${++compteur}`;

const SVG = 'http://www.w3.org/2000/svg';
export function svg(tag: string, attributs: Readonly<Record<string, string>> = {}, ...enfants: SVGElement[]): SVGElement {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
  e.append(...enfants);
  return e;
}
