import type { Mailles } from '../../core/contracts/v0_3';
import type { CarteInteractive } from '../../core/contracts/ports';
import { el } from '../../shared/ui';
import { longueur, nombre } from '../../shared/format/nombres';
export const variation = (avant:number,apres:number) => ({delta:apres-avant,relative:avant>0?100*(apres-avant)/avant:null});
/** Nom court d’un carré de 1 km : « Carré E485 N6854 » (identifiant complet inchangé dans les données). */
export const nomCarre=(id:string):string=>{const m=/(\d+)-(\d+)$/u.exec(id);return m?`Carré E${Number(m[1])/1000} N${Number(m[2])/1000}`:id;};
export function panneauMailles(m:Mailles, carte:()=>CarteInteractive|null) {
 let annee:'1947'|'2010'='1947';let active=false;
 const entree=el('input',{type:'checkbox','aria-label':'Afficher les différences par maille'});
 const select=el('select',{'aria-label':'Comparaison par maille'},el('option',{value:'1947'},'1947 → 2016'),el('option',{value:'2010'},'2010 → 2016'));
 const sortie=el('div',{'aria-live':'polite'});
 const afficher=(id:string)=>{
  const f=m.features.find(f=>f.properties.id===id);
  if (!f && id) return;
  liste.value=id;
  if (active) carte()?.selectionnerMaille?.(id || null);
  if (!f) {
   sortie.replaceChildren();
   return;
  }
  const p=f.properties;const d=variation(p.longueurs_m[annee],p.longueurs_m['2016']);
  element.open=true;
  sortie.replaceChildren(el('h3',{},nomCarre(p.id)),el('p',{},`Couverture ${p.couverture} : ${nombre(100*p.surface_couverte_m2/1000000,1)} % du carré. ${annee} : ${longueur(p.longueurs_m[annee])} ; 2016 : ${longueur(p.longueurs_m['2016'])}. Différence : ${nombre(d.delta,1)} m ; relative : ${d.relative===null?'non calculé (référence nulle)':nombre(d.relative,1)+' %'}.`));
 };
 const liste=el('select',{'aria-label':'Consulter une maille'},el('option',{value:''},'Choisir un carré…'),...m.features.map(f=>el('option',{value:f.properties.id},nomCarre(f.properties.id)+' — '+f.properties.couverture)));
 const actualiserGrille = () => {
  const vue = carte();
  vue?.afficherMailles?.(active ? m : null, annee);
  if (active) vue?.selectionnerMaille?.(liste.value || null);
 };
 liste.addEventListener('change',()=>afficher(liste.value));
 entree.addEventListener('change',()=>{active=entree.checked;actualiserGrille();});
 select.addEventListener('change',()=>{
  annee=select.value as '1947'|'2010';
  actualiserGrille();
  if (liste.value) afficher(liste.value);
 });
 const element=el('details',{},el('summary',{},'Différences par carré de 1 km'),el('label',{},entree,'Afficher la grille'),select,
 el('p',{class:'aide'},'On compare les haies des deux cartes, là où les deux sont couvertes.'),
 el('ul',{class:'aide'},
  el('li',{},'Vert — la longueur totale des haies est plus grande sur la carte de 2016.'),
  el('li',{},'Brun — elle est plus petite sur la carte de 2016.'),
  el('li',{},'Gris — même longueur sur les deux cartes.'),
  el('li',{},'Pointillés — seule une partie du carré est couverte aux deux dates.')),
 el('p',{class:'aide'},'Une différence peut venir du terrain ou du relevé. Pour confirmer une plantation ou une disparition, il faut d’autres observations.'),
 liste,sortie);
 const basculerSelection = (id: string) => afficher(liste.value === id ? '' : id);
 return {element,basculerSelection};
}
