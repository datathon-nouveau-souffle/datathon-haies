"""Relit le réseau segmenté et contrôle ses références, mesures et sources H11."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import geopandas as gpd
import networkx as nx
from shapely.geometry import Point
from diagnostic import charger


def verifier(dossier, h11):
    dossier = Path(dossier)
    segments = gpd.read_file(dossier / 'reseau_segments.gpkg', layer='segments')
    nodes = gpd.read_file(dossier / 'reseau_segments.gpkg', layer='noeuds')
    report = json.loads((dossier / 'resume.json').read_text())
    haies, bois, sources = charger(h11)
    haies = haies[haies.Nature.eq('haie')]
    assert sources == report['sources'], 'Empreintes des sources différentes'
    assert segments.crs.to_epsg() == nodes.crs.to_epsg() == 2154
    assert segments.segment_id.is_unique and nodes.noeud_id.is_unique
    assert segments.is_valid.all() and not segments.is_empty.any()
    assert nodes.is_valid.all() and not nodes.is_empty.any()
    assert set(segments.source_uid) == set(haies.source_uid)
    assert segments.longueur_m.gt(0).all()
    assert abs(segments.length - segments.longueur_m).max() < 1e-6
    positions = nodes.set_index('noeud_id').geometry.to_dict()
    graph = nx.MultiGraph()
    max_error = 0.
    for row in segments.itertuples():
        graph.add_edge(row.noeud_debut, row.noeud_fin, key=row.segment_id)
        for node, xy in [(row.noeud_debut, row.geometry.coords[0]),
                         (row.noeud_fin, row.geometry.coords[-1])]:
            max_error = max(max_error, positions[node].distance(Point(xy)))
    assert set(graph) == set(positions) and max_error < 1e-6
    totals = segments.groupby('source_uid').longueur_m.sum().to_dict()
    with (dossier / 'parents.csv').open() as stream:
        parents = list(csv.DictReader(stream))
    assert len(parents) == len(totals) == len({p['source_uid'] for p in parents})
    max_length_error = max(abs(totals[p['source_uid']] - float(p['longueur_support_m'])) for p in parents)
    assert max_length_error < 1e-6
    with (dossier / 'contacts_bois.csv').open() as stream:
        contacts = list(csv.DictReader(stream))
    pairs = {(p['noeud_id'], p['bois_source_uid']) for p in contacts}
    assert len(pairs) == len(contacts)
    assert all(node in positions and wood in set(bois.source_uid) for node, wood in pairs)
    assert (len(segments), len(nodes), len(contacts)) == (report['segments'], report['noeuds'], report['contacts_noeud_bois'])
    assert nx.number_connected_components(graph) == report['composantes_haies_seules']
    assert report['partition_parents_bois_identique'] and report['dpc'] is None
    return {'statut': 'controles_serialisation_reussis', 'segments': len(segments),
            'parents': len(parents), 'noeuds': len(nodes), 'contacts_bois': len(contacts),
            'erreur_max_noeud_m': max_error, 'erreur_max_longueur_parent_m': max_length_error,
            'sources_identiques': True,
            'limite': 'Contrôle de sérialisation et de cohérence ; aucune validation écologique'}


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--dossier', type=Path, required=True)
    ap.add_argument('--h11', type=Path, required=True)
    args = ap.parse_args()
    verification = verifier(args.dossier, args.h11)
    (args.dossier / 'verification.json').write_text(json.dumps(verification, ensure_ascii=False, indent=2) + '\n')
    files = sorted(p for p in args.dossier.iterdir() if p.is_file() and p.name != 'manifest.json')
    manifest = [{'file': p.name, 'bytes': p.stat().st_size,
                 'sha256': hashlib.sha256(p.read_bytes()).hexdigest()} for p in files]
    (args.dossier / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(json.dumps(verification, ensure_ascii=False, indent=2))
