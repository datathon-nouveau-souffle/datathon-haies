// @vitest-environment node
import { expect, it } from 'vitest';
import { construireManifeste, workerPour, fichiersDistribution, hash } from '../../../scripts/preparer-offline.mjs';

it('manifeste reproductible : insertion permutée, SHA-256 et poids exacts',()=>{
  const a=new Map([['index.html',Buffer.from('été')],['data/x.json',Buffer.from('{"n":0}')]]);
  const m=construireManifeste(a);
  expect(construireManifeste(new Map([...a].reverse()))).toEqual(m);
  expect(m.octets).toBe(12);
  expect(m.fichiers.find(f=>f.chemin==='index.html')!.sha256).toBe(hash(Buffer.from('été')));
  expect(workerPour(m)).not.toContain('__MANIFESTE__');
  expect(workerPour(m)).toContain(m.version);
});
it('une donnée ou le worker changent la version',()=>{
  const a=new Map([['index.html',Buffer.from('v1')]]);
  const m=construireManifeste(a);
  expect(construireManifeste(new Map([['index.html',Buffer.from('v2')]])).version).not.toBe(m.version);
  expect(construireManifeste(a,'autre moteur de copie').version).not.toBe(m.version);
});
it('distribution : pilote, provenance, historiques et bibliothèques locaux ; aucune fixture ou archive double',()=>{
  const fichiers=fichiersDistribution();
  expect(fichiers.has('data/metadata.json')).toBe(true);
  expect(fichiers.has('data/sources.json')).toBe(true);
  expect(fichiers.has('data/etats/1947/troncons.geojson')).toBe(true);
  expect([...fichiers.keys()].some(k=>k.startsWith('assets/')&&k.includes('adaptateur-leaflet'))).toBe(true);
  expect([...fichiers.keys()].some(k=>k.includes('essai')||k.includes('fixtures')||k.endsWith('.gz'))).toBe(false);
});
