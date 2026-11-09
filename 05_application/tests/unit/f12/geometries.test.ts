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
 it('conserve les lignes et multi-lignes valides',()=>{
  const f=base();expect(validerExtension('candidats','candidats.json',f,new Map(),2016).ok).toBe(true);
 });
});
