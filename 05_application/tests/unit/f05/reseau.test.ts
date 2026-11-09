// @vitest-environment node
import {it,expect} from 'vitest';
import {reseauAssocie} from '../../../src/features/f05';
import {chargerPaquet} from '../../../src/core/data/charger';
import {baseFixture,lecteurFichiers} from '../../integration/lecteur-fichiers';
it('réutilise les composantes livrées avec bois dédoublonnés et composante absente',async()=>{
 const c=await chargerPaquet(baseFixture('valid/complet'),{lecteur:lecteurFichiers});
 if(c.etat!=='pret')throw Error('fixture');const p=c.paquet;
 const id=p.troncons[0]!.properties.composante_id!;
 const r=reseauAssocie(p,id);
 expect(new Set(r.ids).size).toBe(r.ids.length);
 expect(r.haies).toBe(p.troncons.filter(t=>t.properties.composante_id===id).length);
 const bois=p.boisements.filter(b=>b.properties.composante_id===id);
 expect(r.bois).toBe(bois.length);expect(r.surface).toBe(bois.reduce((n,b)=>n+b.properties.surface_m2,0));
 expect(reseauAssocie(p,'absent')).toEqual({ids:[],haies:0,bois:0,surface:0});
});
