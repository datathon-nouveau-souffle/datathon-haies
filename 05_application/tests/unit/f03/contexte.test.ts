// @vitest-environment node
import {describe,it,expect} from 'vitest';
import {chargerPaquet} from '../../../src/core/data/charger';
import {baseDe,lecteurFichiers} from '../../integration/lecteur-fichiers';
const base=baseDe(process.cwd()+'/public/data');
describe('contexte visuel réel et périmètres',()=>{
 it('lie les sources contrôlées sans changer le réseau ni les résultats des scénarios',async()=>{
  const r=await chargerPaquet(base,{lecteur:lecteurFichiers});if(r.etat!=='pret')throw Error(r.etat);const p=r.paquet;
  expect(p.extensions.contexte.etat).toBe('absente');
  const contexte=await p.chargerContexte!();
  if(contexte.etat==='disponible')expect(contexte.donnees.couches.map(c=>[c.id,c.features.length])).toEqual([['routes',20617],['hydrographie',3160]]);
  expect(p.troncons).toHaveLength(15520);expect(p.scenarios).toHaveLength(13);expect(p.scenarios[0]!.indicateur_avant).toBe(2719);
 });
 for(const [nom,muter]of [
  ['géométrie mal formée',(v:any)=>{v.couches[0].features[0].geometry.coordinates=[0,48];}],
  ['source manquante',(v:any)=>{v.couches[0].source_id='absent';}],
  ['empreinte étrangère',(v:any)=>{v.couches[0].entree_sha256='a'.repeat(64);}],
  ['fictif',(v:any)=>{v.fictif=true;}],
 ]as const)it(`refuse ${nom} dans le contexte tout en gardant la carte exploitable`,async()=>{
  const r=await chargerPaquet(base,{lecteur:async url=>{const reponse=await lecteurFichiers(url);if(!url.endsWith('/contexte.json')||!reponse.ok)return reponse;const v=await reponse.json();muter(v);return new Response(JSON.stringify(v));}});
  expect(r.etat).toBe('pret');if(r.etat==='pret'){expect((await r.paquet.chargerContexte!()).etat).toBe('invalide');expect(r.paquet.troncons).toHaveLength(15520);}
 });
});

it('aucune lecture initiale et une seule lecture pour deux activations concurrentes',async()=>{
 let lectures=0;const r=await chargerPaquet(base,{lecteur:async u=>{if(u.endsWith('/contexte.json'))lectures++;return lecteurFichiers(u);}});
 expect(lectures).toBe(0);if(r.etat!=='pret')throw Error(r.etat);
 const [a,b]=await Promise.all([r.paquet.chargerContexte!(),r.paquet.chargerContexte!()]);expect(a).toBe(b);expect(a.etat).toBe('disponible');expect(lectures).toBe(1);
});

it('permet une nouvelle lecture après un échec réseau',async()=>{
 let essais=0;const r=await chargerPaquet(base,{lecteur:async u=>{if(u.endsWith('/contexte.json') && essais++===0)throw Error('réseau');return lecteurFichiers(u);}});if(r.etat!=='pret')throw Error(r.etat);
 expect((await r.paquet.chargerContexte!()).etat).toBe('erreur');expect((await r.paquet.chargerContexte!()).etat).toBe('disponible');expect(essais).toBe(2);
});
