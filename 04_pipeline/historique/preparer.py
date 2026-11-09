"""Consultation descriptive D02 : mêmes emprise/catégories, sans appariement."""
from pathlib import Path
import argparse, gzip, hashlib, json, math
import geopandas as gpd
from shapely.geometry import mapping
from shapely.ops import unary_union, transform
from pyproj import Transformer
WGS84=Transformer.from_crs(2154,4326,always_xy=True).transform

def ecrire(p,v):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n')
def brut(v):
    return None if v is None or (isinstance(v,float) and math.isnan(v)) else str(v)
def produire(socle,sortie):
    pilote=gpd.read_file(socle/'site_FR2502014.gpkg').to_crs(2154).geometry.union_all()
    sources=json.loads((sortie/'sources.json').read_text())
    rapport={'mode':'descriptif','appariement':'non exécuté : seuils non validés','emprise_sha256':hashlib.sha256((socle/'site_FR2502014.gpkg').read_bytes()).hexdigest(),'etats':[]}
    for annee in [1947,2010,2016]:
        donnees={}; bilan={'annee':annee,'fichiers':{},'categories':{},'anomalies_2000':[]}
        for genre in ['haies','bois']:
            path=socle/f'H11_{genre}_{annee}.gpkg';df=gpd.read_file(path).to_crs(2154)
            assert df.is_valid.all() and not df.is_empty.any()
            bilan['fichiers'][genre]=hashlib.sha256(path.read_bytes()).hexdigest()
            features=[];mesures=[]
            for _,r in df.iterrows():
                geom=r.geometry.intersection(pilote)
                if geom.is_empty or (geom.length if genre=='haies' else geom.area)<=0: continue
                if genre=='haies' and geom.geom_type not in ['LineString','MultiLineString']: raise ValueError(geom.geom_type)
                if genre=='bois' and geom.geom_type not in ['Polygon','MultiPolygon']: raise ValueError(geom.geom_type)
                props={'id':str(r.source_uid),'source_uid':str(r.source_uid),'composante_id':None,
                       'annee_appa_brute':brut(r.annee_appa),'annee_disp_brute':brut(r.annee_disp)}
                if genre=='haies':
                    nature=str(r.Nature);normalisee='ZB' if nature=='zb' else nature
                    assert normalisee in ['haie','CR','ZB']
                    props.update(nature=normalisee,nature_source=nature,etat='existant',longueur_m=geom.length,dpc=None)
                    bilan['categories'][normalisee]=bilan['categories'].get(normalisee,0)+1
                    if normalisee=='haie': mesures.append(geom)
                else: props['surface_m2']=geom.area;mesures.append(geom)
                if annee==2010 and brut(r.annee_disp)=='2000': bilan['anomalies_2000'].append(props['id'])
                # Copie de consultation : mesures non simplifiées ; simplification 1 m seulement pour le rendu.
                simplifie=geom.simplify(1,preserve_topology=True)
                if abs((simplifie.length/geom.length if genre=='haies' else simplifie.area/geom.area)-1)>0.02: simplifie=geom
                geo=transform(WGS84,simplifie)
                features.append({'type':'Feature','properties':props,'geometry':mapping(geo)})
            donnees['troncons' if genre=='haies' else 'boisements']={'type':'FeatureCollection','features':features}
            bilan['longueur_haies_m' if genre=='haies' else 'surface_boisee_m2']=unary_union(mesures).length if genre=='haies' else unary_union(mesures).area
            bilan['nombre_'+genre]=len(features)
        params={'tolerance_raccord_m':None,'dmax_m':None,'statut':'consultation historique descriptive, aucun réseau calculé'}
        params['parametres_hash']=hashlib.sha256(json.dumps(params,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
        meta={'schema_version':'0.2','fictif':False,'millesime':annee,'source':'H11 DREAL — consultation descriptive','projection_calcul':'EPSG:2154','attribution':f'DREAL Normandie, H11 état {annee}, Licence Ouverte 2.0, récupération 2026-11-07','parametres':params,'indicateur':None,'limites':['Consultation descriptive D02, aucun appariement automatique','Dates brutes conservées ; cas 2000 indéterminé','2016 ne représente pas le terrain actuel']}
        paquet={'schema_version':'0.3','contrat_coeur':'0.2','fictif':False,'fichiers':{'troncons':'troncons.geojson','boisements':'boisements.geojson','metadata':'metadata.json','scenarios':'scenarios.json','sources':'sources.json'}}
        fichiers={**{k+'.geojson':v for k,v in donnees.items()},'metadata.json':meta,'scenarios.json':{'schema_version':'0.2','scenarios':[]},'sources.json':{**sources,'sources':[{**s,'millesime':annee,'transformations':s['transformations']+['Consultation historique D02 : intersection du périmètre officiel, mesures EPSG:2154, simplification de rendu 1 m (repli original si mesure modifiée >2 %)']} for s in sources['sources'] if s['source_id']=='H11']},'paquet.json':paquet}
        # Archive compacte de livraison, déterministe, extraite par build en public/data/etats/.
        archive=gzip.compress(json.dumps(fichiers,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode(),mtime=0)
        (sortie/f'h11-{annee}.json.gz').write_bytes(archive)
        bilan['archive_sha256']=hashlib.sha256(archive).hexdigest();bilan['octets_gzip']=len(archive)
        rapport['etats'].append(bilan)
    ecrire(sortie/'chronologie.json',{'schema_version':'1.0','mode':'descriptif','etats':[{'annee':e['annee'],'dossier':f'etats/{e["annee"]}/','archive':f'h11-{e["annee"]}.json.gz','haies':e['categories'].get('haie',0),'bois':e['nombre_bois'],'longueur_haies_m':e['longueur_haies_m'],'surface_boisee_m2':e['surface_boisee_m2'],'anomalies_2000':e['anomalies_2000']} for e in rapport['etats']]})
    print(json.dumps(rapport,ensure_ascii=False,indent=2))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--socle',type=Path,required=True);p.add_argument('--sortie',type=Path,required=True);a=p.parse_args();produire(a.socle,a.sortie)
