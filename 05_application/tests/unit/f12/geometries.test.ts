// @vitest-environment node
import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
import {validerExtension} from '../../../src/core/data/valider';
const base=()=>JSON.parse(readFileSync('fixtures/valid/candidats/candidats.json','utf8'));
describe('audit A2 — forme des tracés avant leur affichage',()=>{
 for(const [nom,type,coordinates] of [
  ['coordonnées plates','LineString',[0.23,48.74]],
  ['un seul point','LineString',[[0.23,48.74]]],
  ['mélange point/ligne','LineString',[[0.23,48.74],0.24]],
  ['ligne vide','MultiLineString',[[]]],
  ['mauvaise profondeur','MultiLineString',[[0.23,48.74],[0.24,48.75]]],
  ['position incomplète','LineString',[[0.23],[0.24,48.75]]],
  ['coordonnée texte','LineString',[[0.23,48.74],['x',48.75]]],
 ] as const)it(`refuse ${nom}`,()=>{
   const f=base();f.candidats[0].geometry={type,coordinates};
   expect(validerExtension('candidats','candidats.json',f,new Map(),2016).ok).toBe(false);
 });
 for(const [nom,anneau] of [
  ['anneau non fermé',[[0,48],[1,48],[1,49],[0,49]]],
  ['anneau de moins de quatre positions',[[0,48],[1,48],[0,48]]],
 ] as const)it(`refuse un polygone avec ${nom}`,()=>{
  const f=JSON.parse(readFileSync('fixtures/valid/complet/communes.geojson','utf8'));
  f.features[0].geometry={type:'Polygon',coordinates:[anneau]};
  expect(validerExtension('communes','communes.geojson',f,new Map(),2016).ok).toBe(false);
 });
 it('conserve les lignes et multi-lignes valides',()=>{
  const f=base();expect(validerExtension('candidats','candidats.json',f,new Map(),2016).ok).toBe(true);
 });
});
