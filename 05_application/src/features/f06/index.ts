import { perimetres } from '../../core/data/perimetres';
import type { PaquetDonnees } from '../../core/contracts/modele';
import { bouton, el } from '../../shared/ui';
import { longueur, surface, nombre } from '../../shared/format/nombres';
import { encadre, niveauxLecture, question } from '../../shared/ui/lecture';
export function secteurDe(p: PaquetDonnees, code: string | null) {
  const ext = p.extensions.secteurs;
  return ext.etat === 'disponible' ? ext.donnees.secteurs.find(s => s.id === (code ?? 'pilote')) ?? null : null;
}
/** Nom affiché : le code d’étude interne ne figure pas dans l’interface (la donnée source reste inchangée). */
const nomAffiche = (nom: string): string => nom === 'Pilote H11 — périmètre officiel' ? 'Zone d’étude' : nom;
export function tableauSecteur(p: PaquetDonnees, code: string | null, retour: () => void): HTMLElement {
  const s = secteurDe(p, code);
  const bloc = el('section', { 'aria-label':'Chiffres du secteur', class:'tableau-secteur' });
  if (!s) { bloc.append(el('p',{},'Statistiques de secteur indisponibles (non calculées).')); return bloc; }
  const format = (v: string | null): string => v ?? 'non calculé';
  bloc.append(el('h3',{},nomAffiche(s.nom)),el('p',{class:'aide'},`Réseau ${p.version.millesime} · couverture ${s.couverture}${code ? ' du périmètre communal (limites 2026)' : ''}`));
  const valeurs = [ ['Linéaire de haies',format(longueur(s.longueur_haies_m))], ['Objets intersectants',format(nombre(s.nombre_objets,0))], ['Surface boisée',format(surface(s.surface_boisee_m2))] ];
  const dl = el('dl', {class:'chiffres-secteur'});
  for (const [label, value] of valeurs) dl.append(el('dt',{},label!),el('dd',{},value!));
  bloc.append(dl);
  const details = el('details',{},el('summary',{},'Définitions et périmètre'),
    el('p',{},'Longueur de l’union des haies (nature haie) découpées au secteur, en Lambert-93 ; boisements réunis avant mesure pour éviter les doubles comptes. Les lignes sur une limite communale sont attribuées au premier code INSEE.'),
    el('p',{},'Un objet traversant compte dans chaque commune intersectée : les nombres d’objets ne s’additionnent pas. Les longueurs et surfaces des secteurs disjoints se conservent.'),
    el('p',{},'Statistiques sur le périmètre officiel Natura 2000 uniquement, indépendantes du zoom et des filtres de liste. Fragmentation : non calculé (définition à valider).'));
  details.append(el('p',{class:'aide perimetre-calcul'},perimetres(p).reseau));
  details.replaceChildren(el('summary',{},'Définitions et périmètre'),
    niveauxLecture('Lire les chiffres du secteur',
      encadre('Chiffres du secteur',
        el('p',{},`${nomAffiche(s.nom)} compte ${valeurs[0]![1]} de haies cartographiées.`),
        question('Qu’est-ce qui est mesuré ?', 'La carte additionne les longueurs de haies et les surfaces de bois du secteur.'),
        question('Une haie peut-elle compter dans deux communes ?', 'Oui. Une haie qui traverse une limite peut être comptée dans chaque commune traversée.')),
      encadre('Méthode de mesure', ...Array.from(details.querySelectorAll('p')))));
  bloc.append(details);
  if (code) bloc.append(bouton({libelle:'Revenir aux chiffres du pilote',surClic:retour}));
  return bloc;
}
