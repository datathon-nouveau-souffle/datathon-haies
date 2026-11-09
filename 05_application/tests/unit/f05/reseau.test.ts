// @vitest-environment node
import {it,expect} from 'vitest';
import {reseauAssocie} from '../../../src/features/f05';
import {chargerPaquet} from '../../../src/core/data/charger';
import {baseFixture,lecteurFichiers} from '../../integration/lecteur-fichiers';
it('réutilise les composantes livrées avec bois dédoublonnés et composante absente',async()=>{
 const c=await chargerPaquet(baseFixture('valid/complet'),{lecteur:lecteurFichiers});
 if(c.etat!=='pret')throw Error('fixture');const p=c.paquet;
 const r=reseauAssocie(p,'c1');
 expect(r.ids).toEqual(['fixture_haies:0','fixture_haies:1','fixture_haies:2','fixture_haies:3','fixture_bois:0','fixture_bois:1']);
 expect(r.haies).toBe(4);expect(r.bois).toBe(2);expect(r.surface).toBeCloseTo(32008.26,2);
 expect(reseauAssocie(p,'absent')).toEqual({ids:[],haies:0,bois:0,surface:0});
});
