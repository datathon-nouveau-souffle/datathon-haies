import type { Filtres } from '../../core/state/etat';
import {el,bouton} from '../../shared/ui';
/** `priorites` : filtre et tri par influence structurelle (D01) proposés seulement si l’extension est disponible. */
export function controlesFiltres(f:Filtres,changer:(f:Partial<Filtres>)=>void,reinitialiser:()=>void,priorites=false):HTMLElement {
 const contenu=el('details',{class:'filtres-avances'},el('summary',{},'Longueur et ordre des résultats'));
 for(const [cle,texte] of [['longueurMin','Longueur minimum (m)'],['longueurMax','Longueur maximum (m)']] as const){
  const input=el('input',{type:'number',min:'0',step:'any','aria-label':texte});input.value=f[cle]===null?'':String(f[cle]);
  input.addEventListener('change',()=>{if(input.validity.valid)changer({[cle]:input.value===''?null:Number(input.value)});});
  contenu.append(el('label',{},texte,input));
 }
 const tri=el('select',{'aria-label':'Trier les résultats'},...([['catalogue','Ordre du catalogue'],['identifiant','Identifiant'],['longueur-croissante','Longueur croissante'],['longueur-decroissante','Longueur décroissante'],...(priorites?[['influence-decroissante','Influence sur les liaisons entre bois']] as const:[])] as const).map(([v,t])=>el('option',{value:v},t)));
 tri.value=f.tri;tri.addEventListener('change',()=>changer({tri:tri.value as Filtres['tri']}));
 contenu.append(tri);
 if(priorites){
  const effet=el('select',{'aria-label':'Effet sur les liaisons entre bois'},...([['tous','Tous les effets'],['positif','Sépare au moins une paire de bois'],['nul','Aucune paire séparée (0 calculé)'],['non_calcule','Non calculé']] as const).map(([v,t])=>el('option',{value:v},t)));
  effet.value=f.effet;effet.addEventListener('change',()=>changer({effet:effet.value as Filtres['effet']}));
  contenu.append(effet);
 }
 contenu.append(el('p',{class:'aide'},`Bornes inclusives, combinées aux autres filtres. Ex æquo départagés par identifiant. ${priorites?'Influence : paires de bois séparées décroissantes, non calculés en dernier ; zéro ≠ sans intérêt écologique.':'Aucune priorité livrée pour ces données : aucun filtre de priorité disponible.'} Les filtres ne modifient pas votre sélection personnelle.`),bouton({libelle:'Réinitialiser les filtres et le secteur',surClic:reinitialiser}));
 return contenu;
}
