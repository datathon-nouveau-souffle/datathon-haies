"""F02/F06 : intersections métriques ; copies d’affichage et statistiques, sources intactes."""
from pathlib import Path
import argparse, hashlib, json
import geopandas as gpd
from shapely.ops import unary_union
from shapely.geometry import mapping

REGLE = 'union-geometrique-frontiere-code-croissant-v1'

def statistiques(haies, bois, secteur, deja=None):
    """Le support partagé avec un secteur précédent est attribué au premier code."""
    decoupes = [g.intersection(secteur) for g in haies.geometry]
    ids = [str(i) for i, g in zip(haies.id, decoupes) if g.length > 0]
    lignes = unary_union([g for g in decoupes if g.length > 0])
    if deja is not None: lignes = lignes.difference(deja)
    surfaces = unary_union([g.intersection(secteur) for g in bois.geometry])
    return {'longueur_haies_m': lignes.length, 'nombre_objets': len(ids),
            'surface_boisee_m2': surfaces.area, 'surface_couverte_m2': secteur.area,
            'troncons_ids': ids, 'fragmentation': None}, lignes

def produire(communes_path, pilote_path, reseau_path, sortie):
    communes = gpd.read_file(communes_path).to_crs(2154)
    pilote_df = gpd.read_file(pilote_path).to_crs(2154)
    haies = gpd.read_file(reseau_path, layer='haies_contacts_exacts').to_crs(2154)
    haies = haies[haies.nature == 'haie'].copy()
    bois = gpd.read_file(reseau_path, layer='boisements').to_crs(2154)
    for frame in [communes, pilote_df, haies, bois]:
        assert frame.geometry.notna().all() and frame.is_valid.all() and not frame.is_empty.any()
    pilote = unary_union(pilote_df.geometry)
    communes = communes[communes.intersects(pilote)].sort_values('code_insee')
    communes = communes[communes.intersection(pilote).area > 0].copy()
    assert communes.code_insee.is_unique
    couverts = [g.intersection(pilote) for g in communes.geometry]
    union = unary_union(couverts)
    assert pilote.difference(union).area < 1, 'Couverture communale incomplète'
    assert sum(g.area for g in couverts) - union.area < 1, 'Communes superposées'
    total, support_total = statistiques(haies, bois, pilote)
    sectors = [{'id':'pilote','nom':'Pilote H11 — périmètre officiel','couverture':'complete',
                'emprise':list(gpd.GeoSeries([pilote],crs=2154).to_crs(4326).total_bounds), **total}]
    deja = None; features = []
    for (_, commune), couvert in zip(communes.iterrows(), couverts):
        # Index spatial, puis prédicat exact : aucune métrique en degrés.
        hs = haies.iloc[haies.sindex.query(couvert, predicate='intersects')]
        bs = bois.iloc[bois.sindex.query(couvert, predicate='intersects')]
        stats, support = statistiques(hs, bs, couvert, deja)
        deja = support if deja is None else unary_union([deja, support])
        couverture = 'complete' if commune.geometry.difference(pilote).area <= 1 else 'partielle'
        geom = gpd.GeoSeries([commune.geometry.simplify(5, preserve_topology=True)],crs=2154).to_crs(4326).iloc[0]
        features.append({'type':'Feature','properties':{'code':commune.code_insee,'nom':commune.nom_officiel,'couverture':couverture},'geometry':mapping(geom)})
        sectors.append({'id':commune.code_insee,'nom':commune.nom_officiel,'couverture':couverture,
                        'emprise':list(geom.bounds),**stats})
    assert abs(sum(x['longueur_haies_m'] for x in sectors[1:])-total['longueur_haies_m']) < 0.01
    assert abs(sum(x['surface_boisee_m2'] for x in sectors[1:])-total['surface_boisee_m2']) < 1
    result={'schema_version':'1.0','millesime':2016,'projection_calcul':'EPSG:2154','regle':REGLE,
            'sources_ids':['H11','admin_express_2026','pilote_fr2502014'],
            'secteurs':sectors}
    sortie=Path(sortie);sortie.mkdir(parents=True,exist_ok=True)
    (sortie/'communes.geojson').write_text(json.dumps({'type':'FeatureCollection','schema_version':'0.3','features':features},ensure_ascii=False,separators=(',',':'))+'\n')
    (sortie/'secteurs.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    preuve={'regle':REGLE,'communes':len(features),'haies_sources':len(haies),'boisements_sources':len(bois),
            'ecart_longueur_m':sum(x['longueur_haies_m'] for x in sectors[1:])-total['longueur_haies_m'],
            'ecart_surface_m2':sum(x['surface_boisee_m2'] for x in sectors[1:])-total['surface_boisee_m2'],
            'sources_sha256':{label:hashlib.sha256(Path(path).read_bytes()).hexdigest() for label,path in [('communes',communes_path),('pilote',pilote_path),('reseau',reseau_path)]}}
    print(json.dumps(preuve,ensure_ascii=False,indent=2))
    return preuve

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for nom in ['communes','pilote','reseau','sortie']: p.add_argument('--'+nom,required=True,type=Path)
    a=p.parse_args();produire(a.communes,a.pilote,a.reseau,a.sortie)
