"""Repères cartographiques F03 : routes et hydrographie, sans analyse de franchissement."""
from pathlib import Path
import argparse,gzip,hashlib,json
import geopandas as gpd
from shapely.geometry import mapping
from provenance import date_recuperation


def produire(socle, sortie, registre):
    couches=[];audit={}
    for ident,nom,libelle,source in [
        ('routes','IGN_troncon_de_route.gpkg','Routes','IGN_routes'),
        ('hydrographie','IGN_troncon_hydrographique.gpkg','Hydrographie','IGN_hydrographie')]:
        p=socle/nom;g=gpd.read_file(p,engine='pyogrio')
        assert g.crs.to_epsg()==2154 and g.is_valid.all() and not g.is_empty.any() and g.source_uid.is_unique
        assert set(g.geom_type)<=set(['LineString','MultiLineString'])
        empreinte=hashlib.sha256(p.read_bytes()).hexdigest()
        # Affichage 2D compact uniquement : aucun attribut de trafic ou franchissabilité inféré.
        simplifie=g.geometry.simplify(5,preserve_topology=True).force_2d()
        assert simplifie.is_valid.all() and not simplifie.is_empty.any()
        ll=gpd.GeoSeries(simplifie,crs=2154).to_crs(4326)
        def arrondir(v):
            if isinstance(v,dict):return {k:arrondir(x) for k,x in v.items()}
            if isinstance(v,(tuple,list)):return [arrondir(x) for x in v]
            return round(v,6) if isinstance(v,float) else v
        fs=[{'type':'Feature','properties':{'id':str(uid)},'geometry':arrondir(mapping(geom))} for uid,geom in zip(g.source_uid,ll)]
        couches.append({'id':ident,'libelle':libelle,'source_id':source,'millesime':None,'date_recuperation':date_recuperation(registre,nom.removeprefix('IGN_').removesuffix('.gpkg')),'entree_sha256':empreinte,'features':fs})
        audit[nom]={'sha256':empreinte,'objets':len(g),'epsg':2154,'champs_lus':['geometry','source_uid'],
                    'transformation':'simplification5m,2D,EPSG4326,6decimales ; aucune mesure ou contrainte de franchissement'}
    produit={'schema_version':'1.0','fictif':False,'usage':'contexte_visuel','couches':couches}
    brut=(json.dumps(produit,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n').encode()
    sortie.mkdir(parents=True,exist_ok=True)
    archive=gzip.compress(brut,mtime=0)
    (sortie/'c1-contexte.json.gz').write_bytes(archive)
    print(json.dumps({'sources':audit,'archive_octets':len(archive),'archive_sha256':hashlib.sha256(archive).hexdigest()},ensure_ascii=False,indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--socle',required=True,type=Path);p.add_argument('--sortie',required=True,type=Path)
    p.add_argument('--registre',type=Path,default=Path(__file__).resolve().parents[2]/'02_donnees/registre_telechargements.json')
    a=p.parse_args();produire(a.socle,a.sortie,a.registre)
