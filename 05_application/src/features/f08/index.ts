import type { Mailles } from '../../core/contracts/v0_3';
import type { CarteInteractive } from '../../core/contracts/ports';
import { el } from '../../shared/ui';
import { longueur, nombre } from '../../shared/format/nombres';
export const variation = (avant:number,apres:number) => ({delta:apres-avant,relative:avant>0?100*(apres-avant)/avant:null});
export function panneauMailles(m:Mailles, carte:()=>CarteInteractive|null) {
 let annee:'1947'|'2010'='1947';let active=false;
 const entree=el('input',{type:'checkbox','aria-label':'Afficher les différences par maille'});
 const select=el('select',{'aria-label':'Comparaison par maille'},el('option',{value:'1947'},'1947 → 2016'),el('option',{value:'2010'},'2010 → 2016'));
 const sortie=el('div',{'aria-live':'polite'});
 const afficher=(id:string)=>{
  const f=m.features.find(f=>f.properties.id===id);if(!f)return;const p=f.properties;const d=variation(p.longueurs_m[annee],p.longueurs_m['2016']);
  liste.value=id;
  element.open=true;
  sortie.replaceChildren(el('h3',{},p.id),el('p',{},`Couverture ${p.couverture} : ${nombre(100*p.surface_couverte_m2/1000000,1)} % de la maille. ${annee} : ${longueur(p.longueurs_m[annee])} ; 2016 : ${longueur(p.longueurs_m['2016'])}. Différence : ${nombre(d.delta,1)} m ; relative : ${d.relative===null?'non calculé (référence nulle)':nombre(d.relative,1)+' %'}.`));
 };
 const liste=el('select',{'aria-label':'Consulter une maille'},el('option',{value:''},'Choisir une maille…'),...m.features.map(f=>el('option',{value:f.properties.id},f.properties.id+' — '+f.properties.couverture)));
 liste.addEventListener('change',()=>afficher(liste.value));
 entree.addEventListener('change',()=>{active=entree.checked;carte()?.afficherMailles?.(active?m:null,annee);});
 select.addEventListener('change',()=>{annee=select.value as '1947'|'2010';carte()?.afficherMailles?.(active?m:null,annee);if(liste.value)afficher(liste.value);});
 const element=el('details',{},el('summary',{},'Différences cartographiques par maille'),el('label',{},entree,'Afficher la grille'),select,
 el('p',{class:'aide'},'Grille descriptive de 1 km, origine Lambert-93 (0,0), sans portée écologique. Brun : linéaire inférieur ; vert : supérieur ; gris : égal (seuil 0 m). Bord discontinu : couverture partielle. Comparaison des clichés Nature=haie sur le même périmètre ; aucune disparition, apparition ou perte biologique déduite.'),liste,sortie);
 return {element,afficher};
}
