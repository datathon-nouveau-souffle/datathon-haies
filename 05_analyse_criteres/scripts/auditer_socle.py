"""Audit en lecture seule de19GeoPackages nommés ; aucune note calculée."""
from pathlib import Path
from datetime import datetime,timezone
import sqlite3,json,hashlib,platform,sys
import geopandas as gpd
import shapely,pyproj,numpy as np
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parents[1]
BASE=ROOT/'02_donnees/preparees'
FILES=sorted(BASE.glob('*.gpkg'))
assert len(FILES)==19
site=gpd.read_file(BASE/'site_FR2502014.gpkg',engine='pyogrio').geometry.union_all()
assert pyproj.CRS.from_epsg(2154).is_projected
CATS=['Nature','millesime','libocc_n1','libocc_n2','libocc_n3','libus_n1','libus_n2','libus_n3','libus_n6','nature','etat_de_l_objet','position_par_rapport_au_sol','fictif','tfv','essence','typo','interpr','qualite','leg_simpl','DN','CLASS_CORR','MILMAJ_REG','DELIMIT']
res={'date_utc':datetime.now(timezone.utc).isoformat(),'versions':{'python':platform.python_version(),'geopandas':gpd.__version__,'shapely':shapely.__version__,'pyproj':pyproj.__version__},'site_area_m2':site.area,'layers':[]}
for p in FILES:
 con=sqlite3.connect('file:'+str(p.resolve())+'?mode=ro',uri=True)
 t,=con.execute("select table_name from gpkg_contents where data_type='features'").fetchone()
 cols=[x[1] for x in con.execute('pragma table_info("'+t+'")')];geo=con.execute('select column_name from gpkg_geometry_columns').fetchone()[0]
 q=lambda x:'"'+x.replace('"','""')+'"'
 n=con.execute('select count(*) from '+q(t)).fetchone()[0]
 nulls=dict(zip([c for c in cols if c not in ['fid',geo]], con.execute('select '+','.join('sum('+q(c)+' IS NULL)' for c in cols if c not in ['fid',geo])+' from '+q(t)).fetchone()))
 cats={c:{str(k):v for k,v in con.execute('select '+q(c)+',count(*) from '+q(t)+' group by '+q(c)+' order by count(*) desc limit 40')} for c in CATS if c in cols}
 uid=con.execute('select count(distinct source_uid) from '+q(t)).fetchone()[0]
 g=gpd.read_file(p,columns=['source_uid'],engine='pyogrio');assert g.crs.to_epsg()==2154
 geom=g.geometry
 record={'file':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size,'count':n,'unique_source_uid':uid,'crs':str(g.crs),'geometry_types':geom.geom_type.value_counts().to_dict(),'geometry_null':int(geom.isna().sum()),'geometry_empty':int(geom.is_empty.sum()),'geometry_invalid':int((~geom.is_valid).sum()),'intersects_site':int(geom.intersects(site).sum()),'nulls':nulls,'categories':cats}
 if set(geom.geom_type.unique())<=set(['Polygon','MultiPolygon']):
  part=geom[geom.intersects(site)].intersection(site)
  u=part.union_all()
  record.update({'coverage_site_fraction':u.area/site.area,'sum_clipped_area_m2':float(part.area.sum()),'union_clipped_area_m2':u.area,'overlap_excess_m2':float(part.area.sum()-u.area)})
 res['layers'].append(record);con.close();print(p.stem,n,flush=True)
(OUT/'resultats/audit_socle.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
