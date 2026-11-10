"""Sondage technique stratifié ; rayons expérimentaux, aucune note écologique."""
from pathlib import Path
import json,hashlib,math,csv,os
import geopandas as gpd
import numpy as np
from shapely import union_all,intersection,area,STRtree
R=Path(__file__).resolve().parents[2];O=Path(__file__).resolve().parents[1]/'resultats'
D=Path(os.environ.get('HAIES_DONNEES_APPLICATION','/Users/rayanramdani/Desktop/haies-livraison-90f28488793d/haies-local-859c735c214d/site/data'))
prio=json.load(open(D/'priorites.json')); vals=prio['valeurs'];lookup={v['source_uid']:v for v in vals}
key=lambda x:hashlib.sha256(x['source_uid'].encode()).hexdigest()
sel=sorted([v for v in vals if v['paires_perdues']==0],key=key)[:60]+sorted([v for v in vals if v['paires_perdues']>0],key=key)[:60]
sel.append(vals[0]);ids={x['source_uid'] for x in sel}
# Identité contrôlée : même numéro d'enregistrement H11, jamais une jointure spatiale approchée.
original=gpd.read_file(R/'02_donnees/preparees/H11_haies_2016.gpkg',columns=['source_uid','Nature'],engine='pyogrio')
original=original[original.Nature=='haie'].copy()
par_num={str(uid).rsplit(':',1)[-1]:uid for uid in original.source_uid}
assert len(par_num)==len(original)==len(lookup)
assert set(par_num)=={uid.rsplit(':',1)[-1] for uid in lookup}
correspondance={par_num[uid.rsplit(':',1)[-1]]:uid for uid in ids}
h=original[original.source_uid.isin(correspondance)].copy()
h['source_uid']=h.source_uid.map(correspondance)
assert len(h)==len(ids) and h.crs.to_epsg()==2154
mos=gpd.read_file(R/'02_donnees/preparees/MOS61.gpkg',columns=['typocc_n3','libocc_n3','libocc_n5','libus_n6'],engine='pyogrio');tree=STRtree(mos.geometry.values)
classes=sorted(mos['typocc_n3'].unique());assert len(classes)==6
water=gpd.read_file(R/'02_donnees/preparees/IGN_troncon_hydrographique.gpkg',columns=['source_uid'],engine='pyogrio');wtree=STRtree(water.geometry.values)
roads=gpd.read_file(R/'02_donnees/preparees/IGN_troncon_de_route.gpkg',columns=['source_uid','position_par_rapport_au_sol'],engine='pyogrio');rtree=STRtree(roads.geometry.values)
wet=gpd.read_file(R/'02_donnees/preparees/humides_emprise.gpkg',columns=['source_uid','leg_simpl'],engine='pyogrio');wetTree=STRtree(wet.geometry.values)
rows=[]
for _,haie in h.iterrows():
 g=haie.geometry
 wi=wtree.nearest(g);ri=rtree.nearest(g)
 for rayon in [50,100,250]:
  b=g.buffer(rayon);idx=tree.query(b,predicate='intersects');m=mos.iloc[idx];pieces=intersection(m.geometry.values,b);a=area(pieces);covered=union_all(pieces).area;total=float(a.sum());coverage=covered/b.area
  proportions=[float(a[(m.typocc_n3==c).values].sum()/total) for c in classes] if total>0 else []
  entropy=-sum(p*math.log(p) for p in proportions if p>0)/math.log(len(classes)) if total>0 else None
  mask=m.libocc_n5.isin(['Prairies naturelles','Pelouses naturelles']).values
  prairie=union_all(pieces[mask]).area/b.area
  wetidx=wetTree.query(b,predicate='intersects');w=wet.iloc[wetidx];wetpieces=intersection(w.geometry.values,b)
  fraction=union_all(wetpieces).area/b.area
  terrain=union_all(wetpieces[(w.leg_simpl=='Inventaire terrain ou réglementaire').values]).area/b.area
  rows.append({'source_uid':haie.source_uid,'strate':'D01_positif' if lookup[haie.source_uid]['paires_perdues']>0 else 'D01_nul','rayon_test_m':rayon,'paires_perdues':lookup[haie.source_uid]['paires_perdues'],'connexion_part_reference':lookup[haie.source_uid]['paires_perdues']/prio['reference_paires'],'couverture_mos':coverage,'diversite_couverture_descriptive':entropy,'part_prairies_pelouses_naturelles':prairie,'part_union_inventaire_humide':fraction,'part_humide_terrain_reglementaire':terrain,'distance_eau_m':g.distance(water.geometry.iloc[wi]),'distance_route_m':g.distance(roads.geometry.iloc[ri]),'intersections_route_xy':len(rtree.query(g,predicate='intersects'))})
with (O/'sondage_descripteurs.csv').open('w') as f:
 writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
# Résumé de distribution sur l’univers D01, pas de rang composite.
x=np.array([v['paires_perdues'] for v in vals]);R0=prio['reference_paires']
r={'n':len(x),'zero':int((x==0).sum()),'positifs':int((x>0).sum()),'reference_paires':R0,'max':int(x.max()),'normalisation_part_reference_max':float(x.max()/R0),'log_reference_max':math.log1p(int(x.max()))/math.log1p(R0),'quantiles_positifs':{str(q):float(np.quantile(x[x>0],q)) for q in [0,.25,.5,.75,.95,1]},'sondage':{'haies':len(h),'lignes':len(rows),'selection':'60 zéros et60positifs, plus première haie du classement, ordre SHA256 des IDs ; non représentatif des proportions du pilote','rayons_tests_m':[50,100,250],'choix_ecologique_valide':False},'geometries':'GeoPackage H11 préparé EPSG:2154, sans passage par arrondis de la carte ; bijection sur numéro source contrôlée pour15520haies','classes_mos':{str(c):sorted(mos[mos.typocc_n3==c].libocc_n3.unique().tolist()) for c in classes}}
(O/'sondage_resume.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False))
