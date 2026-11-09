// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../src/core/data/charger';
import { etatStabilite } from '../../src/core/data/sensibilite';
import { creerRapport, rapportCsv, rapportJson } from '../../src/features/f19/rapport';
import { rapportHtml } from '../../src/features/f19/impression';
import { ETAT_INITIAL } from '../../src/core/state/etat';
import { expliquer } from '../../src/features/f10';
import { baseDe, lecteurFichiers } from './lecteur-fichiers';
const dossier=fileURLToPath(new URL('../../public/data/',import.meta.url));
const charger=(modifier?:(nom:string,v:any)=>void)=>chargerPaquet(baseDe(dossier),{lecteur:async url=>{
  if (!modifier) return lecteurFichiers(url);
  const nom=url.split('/').at(-1)!;
  const r=await lecteurFichiers(url); if (!r.ok) return r;
  const v=await r.json(); modifier(nom,v); return new Response(JSON.stringify(v));
}});
describe.skipIf(!existsSync(dossier+'restaurations.json'))('C1 réel : liaisons isolées et contrat versionné',()=>{
  it('explication F10 : réserve de robustesse issue du fichier de sensibilité réel (sensible), pas « non évaluée »',async()=>{
    const r=await charger(); if(r.etat!=='pret') throw Error(r.etat); const p=r.paquet;
    const x=expliquer(p,p.index.troncons.get('drealnorm_haies_n2000_fr2502014_2016_l_061:6271')!);
    const reserves=x.reserves.map(y=>y.texte).join(' ');
    expect(reserves).toContain('sensible aux raccords'); expect(reserves).not.toContain('pas encore évaluée');
    expect(x.reserves.flatMap(y=>y.refs).some(ref=>ref.valeur==='sensible')).toBe(true);
  });
  it('conserve le catalogue D01 et exporte la géométrie historique avec la bonne métrique',async()=>{
    const r=await charger(); if(r.etat!=='pret') throw Error(JSON.stringify(r)); const p=r.paquet;
    expect(p.metadata.indicateur).toBeNull(); expect(p.troncons.every(t=>t.properties.dpc===null)).toBe(true);
    expect(p.extensions.sensibilite.etat).toBe('disponible');
    if(p.extensions.sensibilite.etat==='disponible') expect(etatStabilite(p.extensions.sensibilite.donnees)).toBe('sensible');
    expect(p.scenarios).toHaveLength(13);
    const s=p.scenarios[0]!;
    expect(s.indicateur_avant).toBe(2719); expect(s.indicateur_apres).toBeGreaterThan(2719);
    expect(s.candidat).toBeDefined(); expect(s.troncons_ids).toEqual([]);
    expect(p.index.troncons.has(s.candidat!.id)).toBe(false);
    // État minimal dérivé de l’état initial réel de l’application.
    const etat={...ETAT_INITIAL,chargement:{etat:'pret' as const,paquet:p,source:'C1'},selectionScenarios:[s.id]};
    const rapport=creerRapport(p,etat,'selection');
    expect(rapport.scenarios).toHaveLength(1); expect(rapport.geometries_scenarios).toHaveLength(1);
    expect(rapport.geometries_scenarios[0]!.geometry).toEqual(s.candidat!.geometry);
    expect(rapportJson(rapport)).toContain(s.candidat!.source_uid);
    expect(rapportCsv(rapport)).toContain('paires_bois_reliees_v1');
    expect(rapportHtml(rapport)).toContain(s.candidat!.source_uid);
  });
  for(const [nom,muter] of [
    ['candidat orphelin',(v:any)=>{v.scenarios[0].candidat_id='absent';}],
    ['gain contradictoire',(v:any)=>{v.scenarios[0].gain_paires++;v.scenarios[0].paires_apres++;}],
    ['après incohérent',(v:any)=>{v.scenarios[0].paires_apres++;}],
    ['mélange fictif',(v:any)=>{v.fictif=true;}],
    ['doublon',(v:any)=>{v.scenarios.push(v.scenarios[0]);}],
    ['référence étrangère',(v:any)=>{v.paquet_parametres_hash='a'.repeat(64);}],
    ['paramètres modifiés',(v:any)=>{v.parametres.restauration='autre règle';}],
    ['métrique étrangère',(v:any)=>{v.metric_id='dpc';}],
  ] as const) it(`refuse ${nom} sans casser la carte`,async()=>{
    const r=await charger((f,v)=>{if(f==='restaurations.json')muter(v);});
    expect(r.etat).toBe('pret'); if(r.etat!=='pret')return;
    expect(r.paquet.extensions.restaurations.etat).toBe('invalide');
    expect(r.paquet.scenarios).toEqual([]); expect(r.paquet.troncons).toHaveLength(15520);
  });
});
