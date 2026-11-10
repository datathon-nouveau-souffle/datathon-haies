// @vitest-environment node
import {it,expect} from 'vitest';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chargerPaquet} from '../../../src/core/data/charger';
import {validerExtension} from '../../../src/core/data/valider';
const lecteur=async(url:string)=>{try{return new Response(await readFile(new URL(url),'utf8'));}catch{return new Response('',{status:404});}};
it.each([1947,2010,2016])('état réel %i : contrat, catégories et dates sans métriques héritées',async annee=>{
 const r=await chargerPaquet('file://'+resolve(`public/data/etats/${annee}`)+'/',{lecteur});
 expect(r.etat,r.etat==='invalide'?JSON.stringify(r.problemes.slice(0,4)):'').toBe('pret');if(r.etat!=='pret')return;
 expect(r.paquet.version.millesime).toBe(annee);
 expect(r.paquet.troncons.every(t=>t.properties.dpc===null&&t.properties.composante_id===null)).toBe(true);
 expect(new Set(r.paquet.troncons.map(t=>t.properties.nature))).toEqual(new Set(['haie','CR','ZB']));
 if(annee===2010) {
  const anomalies=r.paquet.troncons.filter(t=>(t.properties as unknown as Record<string,unknown>)['annee_disp_brute']==='2000');
  expect(anomalies).toHaveLength(1);
 }
});
it('refuse une chronologie sortant du paquet et des années répétées',async()=>{
 const c=JSON.parse(await readFile('data/chronologie.json','utf8'));c.etats[0].dossier='../../secret/';c.etats[1].annee=1947;
 expect(validerExtension('chronologie','chronologie.json',c,new Map(),2016).ok).toBe(false);
});
