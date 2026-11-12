import type { Filtres } from '../../core/state/etat';
import {el,bouton} from '../../shared/ui';
/** `priorites` : filtre et tri par influence structurelle (D01) proposés seulement si l’extension est disponible. */
export function controlesFiltres(f:Filtres,changer:(f:Partial<Filtres>)=>void,reinitialiser:()=>void,priorites=false):HTMLElement {
 const contenu=el('details',{},el('summary',{},'Filtrer la liste'));
 for(const [cle,texte] of [['longueurMin','Longueur minimum (m)'],['longueurMax','Longueur maximum (m)']] as const){
  const input=el('input',{type:'number',min:'0',step:'any','aria-label':texte});input.value=f[cle]===null?'':String(f[cle]);
  input.addEventListener('change',()=>{if(input.validity.valid)changer({[cle]:input.value===''?null:Number(input.value)});});
  contenu.append(el('label',{},texte,input));
 }
 const tri=el('select',{'aria-label':'Trier les résultats'},...([['catalogue','Ordre du catalogue'],['identifiant','Identifiant'],['longueur-croissante','Longueur croissante'],['longueur-decroissante','Longueur décroissante'],...(priorites?[['influence-decroissante','Influence sur les liaisons entre bois']] as const:[])] as const).map(([v,t])=>el('option',{value:v},t)));
 tri.value=f.tri;tri.addEventListener('change',()=>changer({tri:tri.value as Filtres['tri']}));
 if(!priorites)contenu.append(tri);
 if(priorites){
  const effet=el('select',{'aria-label':'Liaisons coupées'},...([['tous','Toutes les haies'],['positif','Haies qui coupent au moins une liaison'],['nul','Haies qui ne coupent aucune liaison'],['non_calcule','Non calculé']] as const).map(([v,t])=>el('option',{value:v},t)));
  effet.value=f.effet;effet.addEventListener('change',()=>changer({effet:effet.value as Filtres['effet']}));
  contenu.append(effet);
 }
 contenu.append(el('p',{class:'aide'},'Les filtres ne changent pas votre sélection.'),bouton({libelle:'Effacer les filtres',surClic:reinitialiser}));
 return contenu;
}
