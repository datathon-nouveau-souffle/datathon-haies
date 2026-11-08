"""Prépare les copies métriques et conserve les clés vers chaque objet source."""
from pathlib import Path
import json, zipfile, hashlib
import geopandas as gpd
import pandas as pd
from shapely.geometry import box
from shapely.ops import unary_union
R = Path(__file__).resolve().parents[1]
OUT = R / '02_donnees/preparees'
OUT.mkdir(parents=True, exist_ok=True)
(R / '04_controles').mkdir(exist_ok=True)
EXTENT = box(482988, 6840414, 519317, 6862776)
audit, fields = [], {}

def save(g, name, clip=False):
    g = g.to_crs(2154).copy()
    assert g.source_uid.notna().all() and g.source_uid.is_unique, name + ': identifiants non uniques'
    g['source_invalid'] = ~g.is_valid
    before = g.area
    invalid = g.source_invalid
    g.loc[invalid, 'geometry'] = g.loc[invalid].geometry.make_valid()
    def polygon_parts(geom):
        if geom.geom_type == 'Polygon':
            return [geom]
        if hasattr(geom, 'geoms'):
            return [p for child in geom.geoms for p in polygon_parts(child)]
        return []
    collections = g.geom_type == 'GeometryCollection'
    g['repair_lowerdim_removed'] = collections
    for idx in g.index[collections]:
        parts = polygon_parts(g.at[idx, 'geometry'])
        assert parts, 'Réparation sans surface polygonale'
        g.at[idx, 'geometry'] = unary_union(parts)
    repair_delta = float((g.area - before).abs().sum())
    if clip:
        g.geometry = g.geometry.intersection(EXTENT)
    g['geom_valid'] = g.is_valid
    g['length_m'] = g.length
    g['area_m2'] = g.area
    record = {'layer': name, 'count': len(g), 'invalid_source': int(invalid.sum()),
              'repair_abs_area_delta_m2': repair_delta, 'clipped': clip,
              'repair_lowerdim_removed': int(collections.sum()),
              'invalid': int((~g.is_valid).sum()), 'empty': int(g.is_empty.sum()),
              'null_geom': int(g.geometry.isna().sum()), 'bbox': g.total_bounds.tolist(),
              'geometry_types': g.geom_type.value_counts().to_dict(),
              'duplicate_geometries': int(g.geometry.normalize().to_wkb().duplicated().sum())}
    g.to_file(OUT / f'{name}.gpkg', layer=name, driver='GPKG')
    audit.append(record)
    fields[name] = {c: {'dtype': str(g[c].dtype), 'nulls': int(g[c].isna().sum())}
                    for c in g.columns if c != 'geometry'}
    for filename, value in [('audit_complements.json', audit), ('dictionnaire_complements.json', fields)]:
        (R/'04_controles'/filename).write_text(json.dumps(value, ensure_ascii=False, indent=2))
    print(name, len(g), 'réparations', int(invalid.sum()), flush=True)

for folder in sorted((R/'02_donnees/brut/IGN').iterdir()) + [R/'02_donnees/brut/MOS61']:
    manifest = json.loads((folder/'manifest.json').read_text())
    pages = sorted(folder.glob('page_*.geojson'))
    assert len(pages) == len(manifest)
    assert manifest[-1]['features'] < 5000, 'Extraction incomplète'
    frames = []
    for p, m in zip(pages, manifest):
        assert hashlib.sha256(p.read_bytes()).hexdigest() == m['sha256'], str(p)
        raw = json.loads(p.read_text())['features']
        g = gpd.read_file(p)
        assert len(g) == len(raw) == m['features']
        g['source_record'] = [str(f.get('id', p.name + ':' + str(i))) for i, f in enumerate(raw)]
        g['source_file'] = str(p.relative_to(R))
        key = g['cleabs'] if 'cleabs' in g else g['source_record']
        g['source_uid'] = folder.name + ':' + key.astype(str)
        frames.append(g)
    g = gpd.GeoDataFrame(pd.concat(frames, ignore_index=True), crs=frames[0].crs)
    matched = manifest[0]['numberMatched']
    if str(matched).isdigit():
        assert len(g) == int(matched)
    save(g, 'MOS61' if folder.name == 'MOS61' else 'IGN_' + folder.name)
    if folder.name == 'MOS61':
        save(g[g.libus_n6.eq('Vergers hautes tiges')], 'MOS61_vergers_hautes_tiges')

for name in ['natura', 'grain', 'humides', 'habitats', 'tvb2']:
    p = R/f'02_donnees/brut/{name}/source.zip'
    m = json.loads((p.parent/'manifest.json').read_text())
    assert hashlib.sha256(p.read_bytes()).hexdigest() == m['sha256']
    with zipfile.ZipFile(p) as z:
        shps = [n for n in z.namelist() if n.endswith('.shp')]
    assert len(shps) == 1, 'Plusieurs couches : sélection explicite nécessaire'
    shp = shps[0]
    # Filtrer avant décodage : un attribut UTF-8 tronqué hors emprise empêche
    # la lecture régionale des habitats. Les cinq projections ont été contrôlées.
    g = gpd.read_file(f'/vsizip/{p}/{shp}', bbox=EXTENT.bounds, fid_as_index=True)
    assert g.crs.to_epsg() == 2154 or g.crs.equals('EPSG:2154', ignore_axis_order=True)
    g = g.to_crs(2154)
    g['source_record'] = g.index.astype(str)
    g['source_file'] = str(p.relative_to(R)) + '!' + shp
    g['source_uid'] = name + ':' + m['sha256'][:12] + ':' + g.source_record
    if name == 'natura':
        g = g[g.SITECODE == 'FR2502014'].copy()
        assert len(g) == 1
        save(g, 'site_FR2502014')
    else:
        g = g[g.intersects(EXTENT)].copy()
        assert len(g), name + ': aucune couverture locale'
        save(g, name + '_emprise', clip=True)
