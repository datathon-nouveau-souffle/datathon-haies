import sys, glob
import geopandas as gpd, pandas as pd, numpy as np
from shapely.strtree import STRtree
from shapely.geometry import Point
R=sys.argv[1]
L={y:gpd.read_file(glob.glob(f"{R}/brut/H11_haies_{y}/*.shp")[0]) for y in (1947,2010,2016)}
for y,g in L.items():
    print(f"\n=== {y}: {len(g)} objets")
    print("Nature:", g.Nature.value_counts(dropna=False).to_dict())
    print(pd.crosstab(g.Nature, g.annee_disp.astype(str)).to_string())
    print("doublons exacts:", int(g.geometry.apply(lambda x:x.wkb).duplicated(keep=False).sum()))
w10=set(x.wkb for x in L[2010].geometry)
for d in ("0","2010","2012","2016"):
    s=L[1947][L[1947].annee_disp.astype(str)==d]
    print("1947 disp="+d,len(s),"retrouvés identiques en 2010:",sum(x.wkb in w10 for x in s.geometry))
def conn(g,tols,tmax=50):
    geoms=[p for geom in g.geometry for p in (geom.geoms if geom.geom_type=="MultiLineString" else [geom]) if p.length>0]
    tree=STRtree(geoms); ends=[]
    for i,l in enumerate(geoms):
        c=list(l.coords); ends+=[(i,Point(c[0])),(i,Point(c[-1]))]
    rng=np.random.default_rng(0); ends=[ends[k] for k in rng.choice(len(ends),min(len(ends),8000),replace=False)]
    dm=np.array([min((p.distance(geoms[j]) for j in tree.query(p.buffer(tmax)) if j!=i),default=np.inf) for i,p in ends])
    return {t:round(float((dm<=t).mean()),3) for t in tols}
g=L[2016]; print("raccord 2016 Nature=haie:",conn(g[g.Nature=="haie"],[0.5,2,5,10,20,50]))
