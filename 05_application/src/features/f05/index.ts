import type { PaquetDonnees } from '../../core/contracts/modele';
import { el, bouton } from '../../shared/ui';
import { surface } from '../../shared/format/nombres';
/** Réutilise exactement les composantes du producteur, identifiants opaques. */
export function reseauAssocie(p: PaquetDonnees, composante: string) {
  const haies = p.troncons.filter(t => t.properties.composante_id === composante);
  const bois = p.boisements.filter(b => b.properties.composante_id === composante);
  return { ids: [...new Set([...haies, ...bois].map(o => o.properties.id))], haies: haies.length, bois: bois.length,
    // Un objet bois n’apparaît qu’une fois ; cumul explicite, pas union géométrique.
    surface: bois.reduce((n,b) => n + b.properties.surface_m2, 0) };
}
export function panneauReseau(p: PaquetDonnees, id: string, annuler: () => void): HTMLElement {
  const r = reseauAssocie(p,id);
  return el('section', { 'aria-label':'Réseau associé' }, el('h3', {}, 'Réseau associé'),
    el('p', {}, `${r.haies} haies et ${r.bois} bois qui se touchent de proche en proche (${surface(r.surface)} de bois).`),
    el('p', { class:'aide' }, `Carte de ${p.version.millesime}. La liste n’affiche plus que ce réseau.`),
    el('p', { class:'aide' }, 'Des contacts sur la carte, pas une preuve de passage d’espèces.'),
    bouton({libelle:'Revenir à toutes les haies',surClic:annuler}));
}
