import { nomCourt } from '../../shared/format/noms';
import type {PaquetDonnees} from '../../core/contracts/modele';
import type {EtatApplication,Action} from '../../core/state/etat';
import {el,bouton} from '../../shared/ui';
export function selectionLocale(p:PaquetDonnees,e:EtatApplication,envoyer:(a:Action)=>void,message:string):HTMLElement {
 const d=el('details',{},el('summary',{},`Ma sélection (${e.selectionPersonnelle.length+e.selectionScenarios.length})`),el('p',{class:'message-stockage',role:'status'},message));
 const ul=el('ul');
 for(const [genre,ids] of [['objet',e.selectionPersonnelle],['scénario',e.selectionScenarios]] as const)for(const id of ids){
  const connu=genre==='objet'?(p.index.troncons.has(id)||p.index.boisements.has(id)):p.index.scenarios.has(id);
  ul.append(el('li',{},`${genre==='objet'?nomCourt(id):`scénario : ${id}`}${connu?'':' — référence périmée, absente de ce catalogue'}`,bouton({libelle:`Retirer ${genre} ${id}`,surClic:()=>envoyer({type:genre==='objet'?'selection/retiree':'selection/scenario-retire',id})})));
 }
 d.append(ul);
 if(p.scenarios.length){const choix=el('select',{'aria-label':'Ajouter un scénario à ma sélection'},el('option',{value:''},'Choisir un scénario…'),...p.scenarios.map(s=>el('option',{value:s.id},s.id)));
 choix.addEventListener('change',()=>{if(choix.value)envoyer({type:'selection/scenario-ajoute',id:choix.value});});d.append(choix);}
 const confirmation=el('div');
 d.append(bouton({libelle:'Vider ma sélection',surClic:()=>confirmation.replaceChildren(el('p',{},'Supprimer toute la sélection de ce jeu ?'),bouton({libelle:'Confirmer la suppression',surClic:()=>envoyer({type:'selection/videe'})}),bouton({libelle:'Annuler la suppression',surClic:()=>confirmation.replaceChildren()}))}),confirmation);
 return d;
}
