// @vitest-environment node
import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
import {chargerPaquet} from '../../../src/core/data/charger';
import {validerExtension} from '../../../src/core/data/valider';
import {baseDe,lecteurFichiers} from '../../integration/lecteur-fichiers';
import {perimetres} from '../../../src/core/data/perimetres';
import {ETAT_INITIAL} from '../../../src/core/state/etat';
import {creerRapport,rapportJson,rapportCsv} from '../../../src/features/f19/rapport';
import {rapportHtml} from '../../../src/features/f19/impression';
const base=baseDe(process.cwd()+'/public/data');
describe('contexte visuel réel et périmètres',()=>{
 it('lie les sources contrôlées sans changer le réseau ni les résultats des scénarios',async()=>{
  const r=await chargerPaquet(base,{lecteur:lecteurFichiers});if(r.etat!=='pret')throw Error(r.etat);const p=r.paquet;
  expect(p.extensions.contexte.etat).toBe('disponible');
  if(p.extensions.contexte.etat==='disponible')expect(p.extensions.contexte.donnees.couches.map(c=>[c.id,c.features.length])).toEqual([['routes',20617],['hydrographie',3160]]);
  expect(p.troncons).toHaveLength(15520);expect(p.scenarios).toHaveLength(13);expect(p.scenarios[0]!.indicateur_avant).toBe(2719);
  const e={...ETAT_INITIAL,chargement:{etat:'pret' as const,source:base,paquet:p}};
  const f=creerRapport(p,e,'selection');
  expect(perimetres(p).reseau).toContain('au-delà du site officiel');
  for(const texte of [rapportJson(f),rapportCsv(f),rapportHtml(f)])expect(texte).toContain('au-delà du site officiel');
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
 it('refuse un anneau non fermé dans les communes avant le rendu',()=>{
  const f=JSON.parse(readFileSync('public/data/communes.geojson','utf8'));const g=f.features[0].geometry;
  g.type='Polygon';g.coordinates=[[[0,48],[1,48],[1,49],[0,49]]];
  expect(validerExtension('communes','communes.geojson',f,new Map(),2016).ok).toBe(false);
 });
});
