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
    el('p', {}, `${r.haies} haies · ${r.bois} boisements distincts · surface cumulée des objets boisés : ${surface(r.surface)}.`),
    el('p', { class:'aide' }, `Référence ${p.version.millesime}, composante ${id}. Surface cumulée, chaque ID compté une fois ; les chevauchements éventuels entre polygones ne sont pas retirés. Réseau complet du paquet, indépendant du secteur et des filtres.`),
    el('p', { class:'aide' }, 'Contacts géométriques entre objets entiers ; aucune preuve de passage d’une espèce.'),
    el('details', {}, el('summary', {}, 'Paramètres du réseau livré'), el('p', { class:'parametres-reseau' }, JSON.stringify(p.metadata.parametres))),
    bouton({libelle:'Quitter le réseau associé',surClic:annuler}));
}
