"""Diagnostic structurel H11 ; aucun calcul PC/dPC ou pondération écologique."""
from pathlib import Path
import argparse, hashlib, json, csv
import geopandas as gpd
import networkx as nx
from shapely import STRtree
from shapely.geometry import Point
from axel_graphe import construire_graphe

AXEL_REVISION = '0f767e77aa0cfed61ac532054ad771e5574991a2'

def charger(racine):
    files = sorted(Path(racine).rglob('*2016*.shp'))
    assert len(files) == 2, 'Deux SHP 2016 (haies et bois) attendus dans H11'
    layers, sources = {}, []
    for p in files:
        g = gpd.read_file(p)
        assert g.crs is not None, 'Projection absente : arrêt, aucune supposition'
        g = g.to_crs(2154)
        assert g.is_valid.all() and not g.is_empty.any() and not g.geometry.isna().any()
        kind = 'haie' if set(g.geom_type) <= {'LineString', 'MultiLineString'} else 'bois'
        assert kind not in layers
        g['source_uid'] = [f'{p.stem}:{i}' for i in range(len(g))]
        layers[kind] = g
        # Les attributs et projections font aussi partie de la source du calcul.
        for suffix in ['.shp', '.dbf', '.shx', '.prj', '.cpg']:
            side = p.with_suffix(suffix)
            if side.exists():
                sources.append({'file': side.name, 'sha256': hashlib.sha256(side.read_bytes()).hexdigest()})
    return layers['haie'], layers['bois'], sources

def resume_graphe(g):
    comps = list(nx.connected_components(g))
    sizes = sorted((len(c) for c in comps), reverse=True)
    counts = {}
    for u, v in g.edges:
        key = '-'.join(sorted([g.nodes[u]['type'], g.nodes[v]['type']]))
        counts[key] = counts.get(key, 0) + 1
    return {'noeuds': len(g), 'contacts': g.number_of_edges(), 'contacts_par_type': counts,
            'composantes': len(comps), 'plus_grande_composante_objets': sizes[0] if sizes else 0,
            'haies_isolees': sum(g.degree(n) == 0 for n in g if n[0] == 'h'),
            'composantes_avec_au_moins_deux_bois': sum(sum(n[0] == 'b' for n in c) >= 2 for c in comps)}

def extremites(haies, rayon=50):
    geoms = list(haies.geometry)
    tree = STRtree(geoms)
    distances = []
    for i, geom in enumerate(geoms):
        parts = list(geom.geoms) if geom.geom_type == 'MultiLineString' else [geom]
        for part in parts:
            for coord in [part.coords[0], part.coords[-1]]:
                point = Point(coord)
                near = [point.distance(geoms[j]) for j in tree.query(point.buffer(rayon).envelope) if j != i]
                distance = min(near, default=float('inf'))
                distances.append(distance)
    return {'extremites': len(distances), 'rayon_recherche_m': rayon,
            'sans_autre_haie_dans_50m': sum(d > rayon for d in distances),
            'raccordees_par_seuil': {str(t): sum(d <= t for d in distances) for t in [0, .5, 2, 5, 10, 20, 50]}}

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--h11', required=True, type=Path)
    ap.add_argument('--sortie', required=True, type=Path, help='Dossier neuf : jamais écrasé')
    args = ap.parse_args()
    assert not args.sortie.exists(), 'Sortie existante : choisir un nouveau dossier'
    all_haies, bois, sources = charger(args.h11)
    haies = all_haies[all_haies.Nature.eq('haie')].copy().reset_index(drop=True)
    report = {'revision_code_axel': AXEL_REVISION, 'sources': sources, 'annee': 2016,
              'projection': 'EPSG:2154', 'natures_source': all_haies.Nature.value_counts().to_dict(),
              'bois': len(bois), 'haies': len(haies), 'dpc': None,
              'modele': 'Graphe de contacts entre objets entiers ; pas un réseau de segments nodés aux croisements',
              'extremites_haies_seules': extremites(haies), 'sensibilite': []}
    baseline = None
    for cr in [False, True]:
        selection = all_haies[all_haies.Nature.isin(['haie', 'CR'] if cr else ['haie'])].copy().reset_index(drop=True)
        for tolerance in [0, .5, 2, 5, 10, 20]:
            g = construire_graphe(selection, bois, {'tolerance_m': tolerance, 'largeur_haie_habitat_m': 0})
            record = {'CR_inclus_comme_connecteurs': cr, 'tolerance_m': tolerance, **resume_graphe(g)}
            report['sensibilite'].append(record)
            print(json.dumps(record), flush=True)
            if not cr and tolerance == 0:
                baseline = g
    # Diagnostic des contacts géométriques réels, sans raccord ajouté.
    geoms = list(haies.geometry)
    pairs = [(u[1], v[1]) for u, v in baseline.edges if u[0] == v[0] == 'h']
    report['contacts_haie_haie_zero'] = {
        'croisements_interieurs': sum(geoms[i].crosses(geoms[j]) for i, j in pairs),
        'touches': sum(geoms[i].touches(geoms[j]) for i, j in pairs),
        'superpositions_partielles': sum(geoms[i].overlaps(geoms[j]) for i, j in pairs)}
    components = {n: f'c{min(nodes)}' for nodes in nx.connected_components(baseline) for n in nodes}
    haies['id'] = haies.source_uid
    haies['longueur_m'] = haies.length
    haies['composante_id'] = [components[('h', i)] for i in range(len(haies))]
    haies['dpc'] = None
    haies['etat'] = 'existant'
    haies['nature'] = haies.Nature.replace({'zb': 'ZB'})
    # GeoPackage ne distingue pas Nature/nature : conserver le champ brut sous un autre nom.
    haies = haies.rename(columns={'Nature': 'nature_source'})
    args.sortie.mkdir(parents=True)
    haies.to_file(args.sortie/'reseau.gpkg', layer='haies_contacts_exacts', driver='GPKG')
    bois = bois.copy().reset_index(drop=True)
    bois['id'] = bois.source_uid
    bois['surface_m2'] = bois.area
    bois['composante_id'] = [components[('b', i)] for i in range(len(bois))]
    bois.to_file(args.sortie/'reseau.gpkg', layer='boisements', driver='GPKG')
    ids = {**{('h', i): row.id for i, row in haies.iterrows()}, **{('b', i): row.id for i, row in bois.iterrows()}}
    with (args.sortie/'contacts.csv').open('w', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(['source_id', 'cible_id', 'ecart_m'])
        writer.writerows((ids[u], ids[v], data['ecart']) for u, v, data in baseline.edges(data=True))
    def geojson(frame, filename):
        value = json.loads(frame.to_crs(4326).to_json(drop_id=True))
        (args.sortie/filename).write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')))
    geojson(haies[['id', 'source_uid', 'etat', 'nature', 'longueur_m', 'composante_id', 'dpc', 'geometry']], 'troncons.geojson')
    geojson(bois[['id', 'source_uid', 'surface_m2', 'composante_id', 'geometry']], 'boisements.geojson')
    (args.sortie/'scenarios.json').write_text(json.dumps({'schema_version': '0.2',
        'scenarios': []}, ensure_ascii=False, indent=2))
    (args.sortie/'diagnostic.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    parametres = {'tolerance_raccord_m': 0, 'dmax_m': None, 'CR_inclus': False,
                  'statut': 'diagnostic de contacts exacts, pas choix écologique'}
    parametres['parametres_hash'] = hashlib.sha256(json.dumps(parametres, sort_keys=True,
        ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()
    (args.sortie/'metadata.json').write_text(json.dumps({'schema_version': '0.2', 'fictif': False,
        'millesime': 2016, 'source': 'H11 DREAL', 'projection_calcul': 'EPSG:2154',
        'unite_troncon': 'un objet linéaire H11 source entier, sans découpe aux jonctions',
        'identifiants': 'id = source_uid : nom du SHP et numéro de ligne source, stable pour ce cliché seulement',
        'attribution': 'DREAL Normandie — H11 FR2502014, état 2016 ; Licence Ouverte 2.0 ; récupération 2026-11-07',
        'parametres': parametres,
        'indicateur': None, 'limites': ['Contacts entre objets entiers', 'Pas de chemin métrique validé',
        'Pas de dPC ni de dispersion', 'Pas de contrôle de terrain', 'CR testé séparément']}, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
