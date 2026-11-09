import type { Filtres } from '../../core/state/etat';
import {el,bouton} from '../../shared/ui';
export function controlesFiltres(f:Filtres,changer:(f:Partial<Filtres>)=>void,reinitialiser:()=>void):HTMLElement {
 const contenu=el('details',{},el('summary',{},'Longueur et ordre des résultats'));
 for(const [cle,texte] of [['longueurMin','Longueur minimum (m)'],['longueurMax','Longueur maximum (m)']] as const){
  const input=el('input',{type:'number',min:'0',step:'any','aria-label':texte});input.value=f[cle]===null?'':String(f[cle]);
  input.addEventListener('change',()=>{if(input.validity.valid)changer({[cle]:input.value===''?null:Number(input.value)});});
  contenu.append(el('label',{},texte,input));
 }
 const tri=el('select',{'aria-label':'Trier les résultats'},...([['catalogue','Ordre du catalogue'],['identifiant','Identifiant'],['longueur-croissante','Longueur croissante'],['longueur-decroissante','Longueur décroissante']] as const).map(([v,t])=>el('option',{value:v},t)));
 tri.value=f.tri;tri.addEventListener('change',()=>changer({tri:tri.value as Filtres['tri']}));
 contenu.append(tri,el('p',{class:'aide'},'Bornes inclusives, combinées aux autres filtres. Ex æquo départagés par identifiant. Indicateurs non calculés : aucun filtre de priorité disponible. Les filtres ne modifient pas votre sélection personnelle.'),bouton({libelle:'Réinitialiser les filtres et le secteur',surClic:reinitialiser}));
 return contenu;
}
