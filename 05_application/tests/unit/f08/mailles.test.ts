// @vitest-environment node
import {expect,it} from 'vitest';
import {readFile} from 'node:fs/promises';
import {variation} from '../../../src/features/f08';
import {validerExtension} from '../../../src/core/data/valider';
it('zéro de référence ne donne pas de pourcentage, baisse et hausse gardent leur signe',()=>{
 expect(variation(0,10)).toEqual({delta:10,relative:null});
 expect(variation(20,10)).toEqual({delta:-10,relative:-50});
 expect(variation(10,15)).toEqual({delta:5,relative:50});
});
it('valide le réel et refuse des longueurs manquantes ou une grille non versionnée',async()=>{
 const b=JSON.parse(await readFile('data/mailles.geojson','utf8'));
 expect(validerExtension('mailles','mailles.geojson',b,new Map(),2016).ok).toBe(true);
 delete b.features[0].properties.longueurs_m['1947'];
 expect(validerExtension('mailles','mailles.geojson',b,new Map(),2016).ok).toBe(false);
 b.taille_m=500;
 expect(validerExtension('mailles','mailles.geojson',b,new Map(),2016).ok).toBe(false);
});
