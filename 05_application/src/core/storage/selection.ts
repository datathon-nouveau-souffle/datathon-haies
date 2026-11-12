import type { PaquetDonnees } from '../contracts/modele';
export const CLE_SELECTION='haies.selection.v1';
export interface SelectionLocale {readonly objets:readonly string[]; readonly scenarios:readonly string[]}
interface Enregistrement extends SelectionLocale {readonly version:string}
type Registre={schema_version:1; jeux:Record<string,Enregistrement>};
const vide=():SelectionLocale=>({objets:[],scenarios:[]});
const identite=(p:PaquetDonnees)=>JSON.stringify([p.metadata.source,p.version.millesime,p.fictif]);
const version=(p:PaquetDonnees)=>p.version.parametres_hash;
const ids=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(x=>typeof x==='string'&&x.length>0);
function lire(brut:string|null):Registre {
 if(brut===null)return {schema_version:1,jeux:{}};
 const r=JSON.parse(brut) as Registre;
 if(r.schema_version!==1||!r.jeux||typeof r.jeux!=='object'||Array.isArray(r.jeux))throw Error('incompatible');
 for(const e of Object.values(r.jeux))if(!e||typeof e.version!=='string'||!ids(e.objets)||!ids(e.scenarios))throw Error('incompatible');
 return r;
}
export function creerPersistance(acces:()=>Pick<Storage,'getItem'|'setItem'>=()=>localStorage) {
 let registre:Registre={schema_version:1,jeux:{}};let lu=false;
 return {
 charger(p:PaquetDonnees):SelectionLocale&{message:string} {
  try {
   if(!lu){registre=lire(acces().getItem(CLE_SELECTION));lu=true;}
   const e=registre.jeux[identite(p)];if(!e)return {...vide(),message:'Sélection locale à ce jeu ; sauvegarde sur cet ordinateur uniquement.'};
   if(e.version!==version(p))return {...vide(),message:`Ancienne version : références non réattribuées (${[...e.objets,...e.scenarios].join(', ')}). Ajoutez une nouvelle sélection pour remplacer cette sauvegarde.`};
   return {objets:[...new Set(e.objets)],scenarios:[...new Set(e.scenarios)],message:'Sélection restaurée pour ce jeu et cette version.'};
  }catch {return {...vide(),message:'Sauvegarde absente, incompatible ou stockage refusé : sélection temporaire disponible. Les anciennes données ne sont pas réattribuées.'};}
 },
 sauver(p:PaquetDonnees,s:SelectionLocale):string {
  registre.jeux[identite(p)]={version:version(p),objets:[...new Set(s.objets)],scenarios:[...new Set(s.scenarios)]};
  try{acces().setItem(CLE_SELECTION,JSON.stringify(registre));return 'Sélection sauvegardée sur cet ordinateur.';}
  catch{return 'Stockage indisponible ou plein : sélection temporaire, non sauvegardée après fermeture.';}
 }
 };
}
