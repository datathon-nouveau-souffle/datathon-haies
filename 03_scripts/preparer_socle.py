"""Préparation reproductible H11 et contrôle des extractions WFS. Python 3.9+."""
from pathlib import Path
import hashlib,json,datetime,os
os.environ.setdefault('MPLCONFIGDIR','/tmp/datathon-mpl')
import geopandas as gpd
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
ROOT=Path(__file__).resolve().parents[1]
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 out=ROOT/'02_donnees/preparees'; out.mkdir(parents=True,exist_ok=True)
 (ROOT/'04_controles').mkdir(parents=True,exist_ok=True)
 assert len(list((ROOT/'02_donnees/brut/H11').rglob('*.shp')))==6, 'Six shapefiles H11 attendus'
 audit=[]; manifest=[]; fields={}; fig,axes=plt.subplots(3,1,figsize=(12,18))
 for p in sorted((ROOT/'02_donnees/brut/H11').rglob('*')):
  if p.is_file() and not p.name.startswith('.'):
   manifest.append({'path':str(p.relative_to(ROOT)), 'sha256':sha(p),'bytes':p.stat().st_size})
 for p in sorted((ROOT/'02_donnees/brut/H11').rglob('*.shp')):
  g=gpd.read_file(p); assert g.crs.to_epsg()==2154
  year=next(y for y in (1947,2010,2016) if str(y) in p.name)
  kind='haies' if '_haies_' in p.name else 'bois'; name=f'H11_{kind}_{year}'
  g['source_uid']=[f'{name}:{i}' for i in range(len(g))]
  g['source_file']=str(p.relative_to(ROOT)); g['geom_valid']=g.geometry.is_valid
  g['length_m']=g.length; g['area_m2']=g.area if kind=='bois' else 0
  g.to_file(out/f'{name}.gpkg',layer=name,driver='GPKG')
  dup=g.geometry.normalize().to_wkb().duplicated(keep=False)
  issues=g[~g.geom_valid|dup|g.geometry.is_empty]
  if len(issues):issues.to_file(ROOT/f'04_controles/{name}_anomalies.gpkg',driver='GPKG')
  fields[name]={c:{'dtype':str(g[c].dtype),'nulls':int(g[c].isna().sum())} for c in g.columns if c!='geometry'}
  dates={c:g[c].fillna('VIDE').astype(str).value_counts().to_dict() for c in g.columns if 'annee' in c.lower() or c=='Nature'}
  audit.append({'layer':name,'count':len(g),'crs':str(g.crs),'bbox':g.total_bounds.tolist(),'invalid':int((~g.geom_valid).sum()),'empty':int(g.geometry.is_empty.sum()),'duplicate_records':int(dup.sum()),'values':dates})
  ax=axes[(1947,2010,2016).index(year)]
  draw=g[g.Nature.str.lower()=='haie'] if kind=='haies' else g
  draw.plot(ax=ax,color='#276845' if kind=='haies' else '#b3c799',linewidth=.25,zorder=2 if kind=='haies' else 1)
  ax.set_title(f'{year} — Haies et zones boisées reçues');ax.set_aspect('equal');ax.set_xlabel('Lambert-93, mètres')
 for filename,value in [('manifest_H11.json',manifest),('audit_H11.json',audit),('dictionnaire_H11.json',fields)]:
  (ROOT/'04_controles'/filename).write_text(json.dumps(value,ensure_ascii=False,indent=2))
 fig.suptitle('FR2502014 — Contrôle des données historiques (pas un état 2026)');fig.tight_layout();fig.savefig(ROOT/'04_controles/carte_H11.png',dpi=140)
 print(json.dumps(audit,ensure_ascii=False))
if __name__=='__main__':main()
