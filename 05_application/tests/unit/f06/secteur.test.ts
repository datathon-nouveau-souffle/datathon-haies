// @vitest-environment node
import { expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { validerExtension } from '../../../src/core/data/valider';
import { secteurDe } from '../../../src/features/f06';
import { ETAT_INITIAL, type EtatApplication } from '../../../src/core/state/etat';
import { reduire } from '../../../src/core/state/reducteur';
import { selectIdsFiltres } from '../../../src/core/state/selecteurs';
import { baseFixture, lecteurFichiers, lireFixture } from '../../integration/lecteur-fichiers';
async function paquet() {
 const r=await chargerPaquet(baseFixture('valid/secteurs'),{lecteur:lecteurFichiers});
 if(r.etat !== 'pret') throw new Error('fixture'); return r.paquet;
}
it('secteur partagé, caches distincts, chiffres indépendants des filtres, null distinct de zéro',async()=>{
 const p=await paquet();
 let e: EtatApplication={...ETAT_INITIAL,chargement:{etat:'pret' as const,source:'fixture',paquet:p}};
 const total=secteurDe(p,null);
 e=reduire(e,{type:'secteur/choisi',code:'99001'});
 expect(selectIdsFiltres(e)).toEqual(['fixture_haies:1']);
 e=reduire(e,{type:'secteur/choisi',code:'99002'});
 expect(selectIdsFiltres(e)).toEqual([]);
 expect(secteurDe(p,e.secteur)?.longueur_haies_m).toBeNull();
 expect(secteurDe(p,e.secteur)?.surface_boisee_m2).toBe(0);
 e=reduire(e,{type:'secteur/choisi',code:null});
 expect(selectIdsFiltres(e).length).toBeGreaterThan(1);
 expect(secteurDe(p,null)).toBe(total);
});
it.each(['version','unite','millésime','doublon','orphelin','surface','nombre','fragmentation'])('refuse %s dans les statistiques',async(cas)=>{
 const p=await paquet();
 const brut=await lireFixture('valid/secteurs','secteurs.json') as {schema_version:string;projection_calcul:string;millesime:number;secteurs:Record<string,unknown>[]};
 const s=brut.secteurs[0]!;
 if(cas==='version')brut.schema_version='99';
 if(cas==='unite')brut.projection_calcul='EPSG:4326';
 if(cas==='millésime')brut.millesime=2026;
 if(cas==='doublon')brut.secteurs.push(s);
 if(cas==='orphelin')s['troncons_ids']=['absent'];
 if(cas==='surface')s['surface_boisee_m2']=999999;
 if(cas==='nombre')s['nombre_objets']=2;
 if(cas==='fragmentation')s['fragmentation']=0;
 expect(validerExtension('secteurs','secteurs.json',brut,p.index.troncons,2016).ok).toBe(false);
});
