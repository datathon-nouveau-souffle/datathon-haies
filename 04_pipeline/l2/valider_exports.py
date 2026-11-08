"""Contrôle le contrat v0.2 L2 et les références entre fichiers."""
from pathlib import Path
import argparse, hashlib, json, math
import geopandas as gpd

def verifier(dossier, reseau):
    dossier = Path(dossier)
    h = json.loads((dossier/'troncons.geojson').read_text())
    b = json.loads((dossier/'boisements.geojson').read_text())
    s = json.loads((dossier/'scenarios.json').read_text())
    m = json.loads((dossier/'metadata.json').read_text())
    assert h['type'] == b['type'] == 'FeatureCollection'
    assert m['schema_version'] == s['schema_version'] == '0.2'
    assert m['fictif'] is False and m['projection_calcul'] == 'EPSG:2154'
    assert m['parametres']['dmax_m'] is None and m['indicateur'] is None
    params = dict(m['parametres']);digest = params.pop('parametres_hash')
    assert hashlib.sha256(json.dumps(params,sort_keys=True,ensure_ascii=False,separators=(',', ':')).encode()).hexdigest() == digest
    ids = {};bois_ids = set()
    for f in h['features']:
        p = f['properties']
        assert p['id'] == p['source_uid'] and isinstance(p['id'],str) and p['id'] not in ids
        assert p['etat'] in ['existant','candidat_restauration'] and p['nature'] in ['haie','CR','ZB']
        assert isinstance(p['longueur_m'],(int,float)) and math.isfinite(p['longueur_m']) and p['longueur_m'] > 0
        assert p['composante_id'] is None or isinstance(p['composante_id'],str)
        assert p['dpc'] is None, 'L2 : dPC non validé doit rester null'
        assert f['geometry']['type'] in ['LineString','MultiLineString']
        ids[p['id']] = p
    for f in b['features']:
        p = f['properties']
        assert isinstance(p['id'],str) and p['id'] not in bois_ids and p['id'] not in ids
        assert math.isfinite(p['surface_m2']) and p['surface_m2'] > 0
        assert f['geometry']['type'] in ['Polygon','MultiPolygon']
        bois_ids.add(p['id'])
    for scenario in s['scenarios']:
        assert scenario['statut'] in ['fictif','calcule','non_valide']
        assert scenario['type'] in ['retrait','restauration']
        assert scenario['troncons_ids'] and set(scenario['troncons_ids']) <= set(ids)
        expected = 'candidat_restauration' if scenario['type']=='restauration' else 'existant'
        assert all(ids[i]['etat']==expected for i in scenario['troncons_ids'])
        assert scenario['statut'] != 'fictif', 'Paquet réel L2'
    g = gpd.read_file(reseau,layer='haies_contacts_exacts')
    bois = gpd.read_file(reseau,layer='boisements')
    assert set(g.id) == set(ids) and set(bois.id) == bois_ids
    assert g.crs.to_epsg() == bois.crs.to_epsg() == 2154
    assert g.id.is_unique and bois.id.is_unique and g.is_valid.all() and bois.is_valid.all()
    for _, row in g.iterrows():
        assert row.id == row.source_uid and abs(row.geometry.length-ids[row.id]['longueur_m']) < 1e-7
        assert all(row[k] == ids[row.id][k] for k in ['nature','etat','composante_id'])
    for _, row in bois.iterrows():
        assert row.id == row.source_uid
        p = next(f['properties'] for f in b['features'] if f['properties']['id']==row.id)
        assert abs(row.geometry.area-p['surface_m2']) < 1e-5
    web = gpd.read_file(dossier/'troncons.geojson').to_crs(2154).set_index('id')
    for _,row in g.iterrows():
        assert row.geometry.hausdorff_distance(web.loc[row.id].geometry) < .001
    return {'schema_version':'0.2','troncons':len(ids),'boisements':len(bois_ids),'scenarios':len(s['scenarios']),
            'ids_identiques_gpkg_geojson':True,'dpc_null':True,'dmax_null':True,
            'longueurs_calculees_2154':True,'retour_projection_erreur_inferieure_mm':True}

if __name__ == '__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--data',required=True,type=Path);ap.add_argument('--reseau',required=True,type=Path)
    args=ap.parse_args();print(json.dumps(verifier(args.data,args.reseau),ensure_ascii=False,indent=2))
