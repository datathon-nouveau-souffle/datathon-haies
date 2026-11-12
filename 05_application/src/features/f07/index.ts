import type { Chronologie } from '../../core/contracts/v0_3';
import { el } from '../../shared/ui';
import { longueur, surface } from '../../shared/format/nombres';
export function explorationHistorique(c: Chronologie, annee: number, changer: (annee:number)=>Promise<boolean>): HTMLElement {
 const select=el('select',{'aria-label':'Année de la carte'});
 select.append(el('option',{value:'reference'},'2016 (carte de référence)'));
 for(const e of c.etats) select.append(el('option',{value:String(e.annee)},String(e.annee)));
 select.value=String(annee); // 0 désigne le paquet L2 initial.
 if(annee===0)select.value='reference';
 const message=el('p',{role:'status',class:'aide'});
 select.addEventListener('change',async()=>{
  const avant=annee;const suivant=select.value==='reference'?0:Number(select.value);
  select.disabled=true;message.textContent='Chargement de l’année…';
  if(!await changer(suivant)) {select.disabled=false;select.value=avant===0?'reference':String(avant);message.textContent='Année indisponible : la vue précédente est conservée.';}
 });
 const e=c.etats.find(e=>e.annee===annee);
 const contenu=el('section',{'aria-label':'Consultation historique'},el('label',{},'Année de la carte ',select),
  el('p',{class:'aide'},'Choisissez une année pour voir la carte de cette date. Changer d’année efface la fiche, le secteur et les filtres.'),
  ...(e?[el('p',{class:'chiffres-historiques'},`${e.haies} haies, soit ${longueur(e.longueur_haies_m)} · ${surface(e.surface_boisee_m2)} de bois.`)]:[]),
  el('p',{class:'precaution'},'Ces cartes décrivent le bocage à une date. Elles ne disent pas quelles haies ont disparu.'),message);
 return el('details',{open:annee!==0?true:undefined},el('summary',{},'Explorer les années'),contenu);
}

/** Onglet Expert : périmètre, appariement, unités et anomalies de l’historique. */
export function noteHistoriqueExpert(c: Chronologie, annee: number): HTMLElement {
 const e=c.etats.find(e=>e.annee===annee);
 return el('section',{'aria-label':'Détails techniques de l’historique'},
  el('p',{class:'aide'},'Clichés découpés au même périmètre officiel, distincts du catalogue L2 initial. Consultation descriptive 1947/2010/2016 : aucune apparition ou disparition déduite, aucun appariement automatique (D02). Les identifiants ne correspondent pas entre années.'),
  ...(e?[el('p',{class:'chiffres-historiques'},`${e.haies} haies ordinaires · ${e.bois} boisements · ${longueur(e.longueur_haies_m)} de haies · ${surface(e.surface_boisee_m2)} de bois (unions métriques sur le périmètre commun). CR/ZB séparés, exclus du linéaire de haies.`)]:[]),
  ...(e?.anomalies_2000.length?[el('p',{role:'note'},`Anomalie : ${e.anomalies_2000.join(', ')} est présent en 2010 avec annee_disp=2000. Valeur brute conservée ; chronologie indéterminée, aucun candidat déduit.`)]:[]));
}
