// @vitest-environment node
import {it,expect} from 'vitest';
import {creerPersistance,CLE_SELECTION} from '../../../src/core/storage/selection';
import {chargerPaquet} from '../../../src/core/data/charger';
import {baseFixture,lecteurFichiers} from '../../integration/lecteur-fichiers';
import {ETAT_INITIAL} from '../../../src/core/state/etat';
import {reduire} from '../../../src/core/state/reducteur';
import {selectTronconsFiltres,selectIdsFiltres,selectExportScope} from '../../../src/core/state/selecteurs';
async function paquet(){const c=await chargerPaquet(baseFixture('valid/complet'),{lecteur:lecteurFichiers});if(c.etat!=='pret')throw Error('fixture');return c.paquet;}
function memoire(){const m=new Map<string,string>();return {m,getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);}};}
it('persistance dédoublonnée, types distincts, portée millésime/fictif et version incompatible',async()=>{
 const p=await paquet(),s=memoire();const a=creerPersistance(()=>s);
 a.sauver(p,{objets:['id','id','périmé'],scenarios:['id']});
 expect(creerPersistance(()=>s).charger(p)).toMatchObject({objets:['id','périmé'],scenarios:['id']});
 expect(a.charger({...p,fictif:false}).objets).toEqual([]);
 expect(a.charger({...p,version:{...p.version,millesime:1947}}).objets).toEqual([]);
 expect(a.charger({...p,version:{...p.version,parametres_hash:'nouvelle'}})).toMatchObject({objets:[],scenarios:[],message:expect.stringContaining('Ancienne version')});
});
it('stockage bloqué et schéma inconnu n’empêchent pas l’usage temporaire',async()=>{
 const p=await paquet();const bloque=creerPersistance(()=>{throw Error('refus');});
 expect(bloque.charger(p).message).toContain('temporaire');expect(bloque.sauver(p,{objets:['x'],scenarios:[]})).toContain('non sauvegardée');
 const m=memoire();m.setItem(CLE_SELECTION,'{"schema_version":99,"jeux":{}}');
 expect(creerPersistance(()=>m).charger(p).objets).toEqual([]);expect(m.getItem(CLE_SELECTION)).toContain('99');
});
it('bornes inclusives, tri stable, filtres/export partagent les IDs sans perdre les favoris',async()=>{
 const p=await paquet();const modifie={...p,troncons:p.troncons.map(t=>({...t,properties:{...t.properties,longueur_m:100}}))};
 let e={...ETAT_INITIAL,chargement:{etat:'pret' as const,source:'fixture',paquet:modifie}};
 e=reduire(e,{type:'selection/ajoutee',id:'fixture_haies:2'}) as typeof e;
 e=reduire(e,{type:'filtres/modifies',filtres:{longueurMin:100,longueurMax:100,tri:'longueur-croissante'}}) as typeof e;
 const ids=selectIdsFiltres(e);expect(ids).toEqual([...ids].sort((a,b)=>a.localeCompare(b,'fr')));
 expect(selectTronconsFiltres(e)).toHaveLength(8);expect(selectExportScope(e,'filtered')?.ids).toEqual(ids);
 e=reduire(e,{type:'filtres/modifies',filtres:{longueurMin:101}}) as typeof e;
 expect(selectIdsFiltres(e)).toEqual([]);expect(e.selectionPersonnelle).toEqual(['fixture_haies:2']);
});
