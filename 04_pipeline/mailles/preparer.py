"""Grille descriptive Lambert-93, version 1 : bord réel, unions et frontières uniques."""
from pathlib import Path
import argparse,json,hashlib,math
import geopandas as gpd
from shapely.geometry import box,mapping
from shapely.ops import unary_union,transform
from pyproj import Transformer

def partition(support,cells):
    deja=None; longueurs=[]
    for cellule in cells:
        morceaux=support.intersection(cellule)
        if deja is not None: morceaux=morceaux.difference(deja)
        longueurs.append(morceaux.length)
        deja=morceaux if deja is None else unary_union([deja,morceaux])
    return longueurs

def variation(avant,apres):
    return {'delta_m':apres-avant,'relative_pct':100*(apres-avant)/avant if avant>0 else None}

def produire(socle,sortie):
    pilote=gpd.read_file(socle/'site_FR2502014.gpkg').to_crs(2154).geometry.union_all()
    taille=1000;x0,y0,x1,y1=pilote.bounds
    cells=[];ids=[]
    for x in range(math.floor(x0/taille)*taille,math.ceil(x1/taille)*taille,taille):
        for y in range(math.floor(y0/taille)*taille,math.ceil(y1/taille)*taille,taille):
            c=box(x,y,x+taille,y+taille).intersection(pilote)
            if c.area>0:cells.append(c);ids.append(f'L93-1000-{x}-{y}')
    totaux={};vals={};sources={}
    for annee in [1947,2010,2016]:
        p=socle/f'H11_haies_{annee}.gpkg';g=gpd.read_file(p).to_crs(2154)
        support=unary_union(g[g.Nature=='haie'].geometry).intersection(pilote)
        vals[annee]=partition(support,cells);totaux[annee]=support.length
        assert abs(sum(vals[annee])-support.length)<0.01,'Non-conservation des longueurs'
        sources[str(annee)]=hashlib.sha256(p.read_bytes()).hexdigest()
    reproj=Transformer.from_crs(2154,4326,always_xy=True).transform
    features=[]
    for i,(id,c) in enumerate(zip(ids,cells)):
        features.append({'type':'Feature','properties':{'id':id,'couverture':'complete' if abs(c.area-1000000)<1 else 'partielle','surface_couverte_m2':c.area,'longueurs_m':{str(a):vals[a][i] for a in vals}},'geometry':mapping(transform(reproj,c))})
    d={'type':'FeatureCollection','schema_version':'1.0','mode':'descriptif','taille_m':taille,'origine':[0,0],'projection_calcul':'EPSG:2154','regle_frontiere':'x-puis-y-croissants','features':features}
    sortie.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
    print(json.dumps({'mailles':len(cells),'totaux_m':totaux,'ecarts_m':{a:sum(vals[a])-totaux[a] for a in vals},'sources_sha256':sources},indent=2))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--socle',type=Path,required=True);p.add_argument('--sortie',type=Path,required=True);a=p.parse_args();produire(a.socle,a.sortie)
