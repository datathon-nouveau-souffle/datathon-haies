from pathlib import Path
import json,collections,os
from shapely.geometry import shape
from shapely import normalize,to_wkb
import geopandas as gpd
R=Path(__file__).resolve().parents[2];O=Path(__file__).resolve().parents[1]/'resultats'
p=Path(os.environ.get('HAIES_DONNEES_APPLICATION','/Users/rayanramdani/Desktop/haies-livraison-90f28488793d/haies-local-859c735c214d/site/data'))
c=json.load(open(p/'candidats.json'))['candidats'];s=json.load(open(p/'restaurations.json'))['scenarios'];d={x['id']:x for x in c}
r={'gains_par_statut':{st:dict(collections.Counter('null' if x['gain_paires'] is None else str(x['gain_paires']) for x in c if x['statut']==st)) for st in sorted({x['statut'] for x in c})},'scenarios_proposes':len(s)}
geom=collections.defaultdict(list)
for x in s:geom[to_wkb(normalize(shape(d[x['candidat_id']]['geometry']))).hex()].append(x['candidat_id'])
r['geometries_scenarios_distinctes_exactes_affichage']=len(geom);r['groupes_geometries_identiques_affichage']=[v for v in geom.values() if len(v)>1]
a=gpd.read_file(R/'02_donnees/preparees/H11_haies_1947.gpkg',where="source_uid='H11_haies_1947:11982'",engine='pyogrio')
b=gpd.read_file(R/'02_donnees/preparees/H11_haies_2010.gpkg',where="source_uid='H11_haies_2010:10564'",engine='pyogrio')
assert len(a)==len(b)==1 and a.crs==b.crs
r['paire_11982_10564_identique_geometries_originales']=bool(a.geometry.iloc[0].equals(b.geometry.iloc[0]))
(O/'audit_restaurations.json').write_text(json.dumps(r,indent=2));print(json.dumps(r))
