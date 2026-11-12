// @vitest-environment node
import {describe,it,expect} from 'vitest';
import {chargerPaquet} from '../../../src/core/data/charger';
import {baseDe,lecteurFichiers} from '../../integration/lecteur-fichiers';
import {perimetres} from '../../../src/core/data/perimetres';
import {ETAT_INITIAL} from '../../../src/core/state/etat';
import {creerRapport,rapportJson,rapportCsv} from '../../../src/features/f19/rapport';
import {rapportHtml} from '../../../src/features/f19/impression';
const base=baseDe(process.cwd()+'/public/data');
describe('périmètres explicités dans les exports réels',()=>{
 it('distingue le réseau entier et les statistiques découpées',async()=>{
  const r=await chargerPaquet(base,{lecteur:lecteurFichiers});if(r.etat!=='pret')throw Error(r.etat);const p=r.paquet;
  expect(p.troncons).toHaveLength(15520);expect(p.scenarios).toHaveLength(13);expect(p.scenarios[0]!.indicateur_avant).toBe(2719);
  const e={...ETAT_INITIAL,chargement:{etat:'pret' as const,source:base,paquet:p}};
  const f=creerRapport(p,e,'selection');
  expect(perimetres(p).reseau).toContain('au-delà du site Natura 2000');
  for(const texte of [rapportJson(f),rapportCsv(f),rapportHtml(f)])expect(texte).toContain('au-delà du site Natura 2000');
 });
});
