import { perimetres } from '../../core/data/perimetres';
import type { PaquetDonnees } from '../../core/contracts/modele';
import { bouton, el } from '../../shared/ui';
import { longueur, nombre } from '../../shared/format/nombres';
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
  bloc.append(el('h3',{},nomAffiche(s.nom)),...(s.couverture==='partielle'?[el('p',{class:'aide'},'Commune en partie dans la zone : seule cette partie est comptée.')]:[]));
  const valeurs = [ ['Linéaire de haies',format(longueur(s.longueur_haies_m))], ['Objets cartographiés',format(nombre(s.nombre_objets,0))], ['Surface de bois',format(s.surface_boisee_m2===null?null:`${nombre(Number(s.surface_boisee_m2)/10_000,0)} ha`)] ];
  const dl = el('dl', {class:'chiffres-secteur'});
  for (const [label, value] of valeurs) dl.append(el('dt',{},label!),el('dd',{},value!));
  bloc.append(dl);
  const details = el('details',{},el('summary',{},'Comment sont calculés ces chiffres ?'),
    el('p',{},'Longueurs et surfaces mesurées après fusion des tracés, pour ne rien compter deux fois.'),
    el('p',{},'Une haie qui traverse plusieurs communes est comptée dans chacune : les nombres d’objets ne s’additionnent pas, les longueurs oui.'),
    el('p',{},'Chiffres sur le site Natura 2000 seul, indépendants du zoom et des filtres.'));
  details.append(el('p',{class:'aide perimetre-calcul'},perimetres(p).reseau));
  details.replaceChildren(el('summary',{},'Comment sont calculés ces chiffres ?'),
    niveauxLecture('Lire les chiffres du secteur',
      encadre('Chiffres du secteur',
        question('Qu’est-ce qui est mesuré ?', 'La carte additionne les longueurs de haies et les surfaces de bois du secteur.'),
        question('Une haie peut-elle compter dans deux communes ?', 'Oui. Une haie qui traverse une limite peut être comptée dans chaque commune traversée.')),
      encadre('Méthode de mesure', ...Array.from(details.querySelectorAll('p')))));
  bloc.append(details);
  if (code) bloc.append(bouton({libelle:'Revenir à toute la zone',surClic:retour}));
  return bloc;
}
