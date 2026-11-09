// @vitest-environment node
import {describe,it,expect} from 'vitest';
import {chargerPaquet} from '../../../src/core/data/charger';
import {baseDe,lecteurFichiers} from '../../integration/lecteur-fichiers';
const base=baseDe(process.cwd()+'/public/data');
describe('contexte visuel réel et périmètres',()=>{
 it('lie les sources contrôlées sans changer le réseau ni les résultats des scénarios',async()=>{
  const r=await chargerPaquet(base,{lecteur:lecteurFichiers});if(r.etat!=='pret')throw Error(r.etat);const p=r.paquet;
  expect(p.extensions.contexte.etat).toBe('disponible');
  if(p.extensions.contexte.etat==='disponible')expect(p.extensions.contexte.donnees.couches.map(c=>[c.id,c.features.length])).toEqual([['routes',20617],['hydrographie',3160]]);
  expect(p.troncons).toHaveLength(15520);expect(p.scenarios).toHaveLength(13);expect(p.scenarios[0]!.indicateur_avant).toBe(2719);
 });
 for(const [nom,muter]of [
  ['géométrie mal formée',(v:any)=>{v.couches[0].features[0].geometry.coordinates=[0,48];}],
  ['source manquante',(v:any)=>{v.couches[0].source_id='absent';}],
  ['empreinte étrangère',(v:any)=>{v.couches[0].entree_sha256='a'.repeat(64);}],
  ['fictif',(v:any)=>{v.fictif=true;}],
 ]as const)it(`refuse ${nom} dans le contexte tout en gardant la carte exploitable`,async()=>{
  const r=await chargerPaquet(base,{lecteur:async url=>{const reponse=await lecteurFichiers(url);if(!url.endsWith('/contexte.json')||!reponse.ok)return reponse;const v=await reponse.json();muter(v);return new Response(JSON.stringify(v));}});
  expect(r.etat).toBe('pret');if(r.etat==='pret'){expect(r.paquet.extensions.contexte.etat).toBe('invalide');expect(r.paquet.troncons).toHaveLength(15520);}
 });
});
