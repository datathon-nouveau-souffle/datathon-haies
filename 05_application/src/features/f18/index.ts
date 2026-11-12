import type {PaquetDonnees} from '../../core/contracts/modele';
import type {EtatApplication,Action} from '../../core/state/etat';
import {el,bouton} from '../../shared/ui';
import {libelleCourt} from '../f09';
import {etiquetteScenario} from '../f13/public';
export function selectionLocale(p:PaquetDonnees,e:EtatApplication,envoyer:(a:Action)=>void,message:string):HTMLElement {
 const d=el('details',{},el('summary',{},`Ma sélection (${e.selectionPersonnelle.length+e.selectionScenarios.length})`),el('p',{class:'message-stockage',role:'status'},message));
 const ul=el('ul');
 // Noms courts (« Haie 6621 », « Haie de 1947 · 240 m · +20 liaisons ») ; les identifiants complets restent dans les exports.
 const nom=(genre:string,id:string):string=>{if(p.fictif)return id;if(genre==='objet')return libelleCourt(id);const s=p.scenarios.find(x=>x.id===id);return s?etiquetteScenario(s):id;};
 for(const [genre,ids] of [['objet',e.selectionPersonnelle],['scénario',e.selectionScenarios]] as const)for(const id of ids){
  const connu=genre==='objet'?(p.index.troncons.has(id)||p.index.boisements.has(id)):p.index.scenarios.has(id);
  ul.append(el('li',{},`${p.fictif?`${genre} : `:''}${nom(genre,id)}${connu?'':' — référence périmée, absente de ce catalogue'}`,bouton({libelle:`Retirer ${nom(genre,id)}`,surClic:()=>envoyer({type:genre==='objet'?'selection/retiree':'selection/scenario-retire',id})})));
 }
 d.append(ul);
 if(p.scenarios.length){const choix=el('select',{'aria-label':'Ajouter un scénario à ma sélection'},el('option',{value:''},'Choisir un scénario…'),...p.scenarios.map(s=>el('option',{value:s.id},p.fictif?s.id:etiquetteScenario(s as never))));
 choix.addEventListener('change',()=>{if(choix.value)envoyer({type:'selection/scenario-ajoute',id:choix.value});});d.append(choix);}
 const confirmation=el('div');
 d.append(bouton({libelle:'Vider ma sélection',surClic:()=>confirmation.replaceChildren(el('p',{},'Supprimer toute la sélection de ce jeu ?'),bouton({libelle:'Confirmer la suppression',surClic:()=>envoyer({type:'selection/videe'})}),bouton({libelle:'Annuler la suppression',surClic:()=>confirmation.replaceChildren()}))}),confirmation);
 return d;
}
