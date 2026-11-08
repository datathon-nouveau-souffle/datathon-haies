"""Contrôles spatiaux et temporels descriptifs ; aucun score écologique."""
from pathlib import Path
import json, os, hashlib
os.environ.setdefault('MPLCONFIGDIR', '/tmp/datathon-mpl')
import geopandas as gpd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from shapely.geometry import box

R = Path(__file__).resolve().parents[1]
P = R/'02_donnees/preparees'
site = gpd.read_file(P/'site_FR2502014.gpkg')
boundary = site.geometry.iloc[0]
extent = box(482988, 6840414, 519317, 6862776)
report = {'site_bbox_m': site.total_bounds.tolist(), 'site_area_m2': boundary.area,
          'acquisition_bbox_m': list(extent.bounds), 'layers': []}
for p in sorted(P.glob('*.gpkg')):
    g = gpd.read_file(p)
    assert g.crs.to_epsg() == 2154
    assert g.source_uid.is_unique and g.source_uid.notna().all()
    assert g.is_valid.all() and not g.is_empty.any() and not g.geometry.isna().any(), p.name
    record = {'layer': p.stem, 'count': len(g), 'intersects_pilot': int(g.intersects(boundary).sum()),
              'geom_types': g.geom_type.value_counts().to_dict()}
    if p.stem in ['MOS61', 'habitats_emprise', 'grain_emprise', 'humides_emprise']:
        selected = g[g.intersects(boundary)]
        cover = selected.geometry.intersection(boundary).union_all()
        record['pilot_surface_covered_pct'] = 100 * cover.area / boundary.area
    chosen = ['Nature', 'annee_appa', 'annee_disp', 'millesime', 'typocc_n1', 'libocc_n5',
              'libus_n6', 'type', 'essence', 'CODE_TFV', 'TFV', 'type_veg', 'classe', 'grain',
              'CLASS_CORR', 'MILMAJ_REG', 'datedebut', 'datefin', 'date_creation', 'date_modification',
              'date_d_apparition', 'date_de_confirmation', 'hauteur', 'largeur', 'precision_planimetrique']
    values = {}
    for c in chosen:
        if c not in g:
            continue
        s = g[c].dropna().astype(str)
        values[c] = {'nulls': int(g[c].isna().sum()), 'unique': int(s.nunique()),
                     'min_lexical': s.min() if len(s) else None, 'max_lexical': s.max() if len(s) else None}
        if s.nunique() <= 100:
            values[c]['counts'] = s.value_counts().to_dict()
    record['field_summary'] = values
    report['layers'].append(record)
    print(p.stem, 'contrôlé', flush=True)
(R/'04_controles/couverture_et_dates.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))

fig, axes = plt.subplots(2, 2, figsize=(16, 11), constrained_layout=True)
layers = [
    [('H11_bois_2016', '#aac68d', .2), ('H11_haies_2016', '#216e39', .25)],
    [('IGN_formation_vegetale', '#aac68d', .2), ('IGN_haie', '#216e39', .2)],
    [('IGN_batiment', '#777777', .2), ('IGN_troncon_de_route', '#ad603b', .25), ('IGN_troncon_de_voie_ferree', '#212121', .7)],
    [('humides_emprise', '#b8dada', .1), ('habitats_emprise', '#d0bcdf', .2), ('IGN_troncon_hydrographique', '#197aaf', .5)]]
titles = ['État historique 2016 — haies et bois', 'IGN — haies BD TOPO et BD Forêt V2',
          'Obstacles potentiels — bâtiments, routes, rail', 'Contexte — zones humides, habitats, hydrographie']
for ax, specs, title in zip(axes.flat, layers, titles):
    for name, color, width in specs:
        g = gpd.read_file(P/f'{name}.gpkg')
        if name == 'H11_haies_2016':
            g = g[g.Nature == 'haie']
        g.plot(ax=ax, color=color, linewidth=width)
    site.boundary.plot(ax=ax, color='#c93030', linewidth=1)
    ax.set(xlim=(extent.bounds[0], extent.bounds[2]), ylim=(extent.bounds[1], extent.bounds[3]), title=title)
    ax.ticklabel_format(style='plain', useOffset=False)
    ax.tick_params(labelsize=7)
    ax.set_xlabel('Lambert-93, mètres')
    handles = [Line2D([0], [0], color='#c93030', label='Limite officielle FR2502014')]
    handles += [Patch(facecolor=color, label=name.replace('IGN_', '').replace('_emprise', '')) for name, color, _ in specs]
    ax.legend(handles=handles, fontsize=7, loc='lower left')
fig.suptitle('Contrôle du socle — emprise H11 + marge technique ≈ 2 km\nDates hétérogènes : cette carte ne représente pas un état écologique unique en 2026', fontsize=14)
fig.savefig(R/'04_controles/carte_controle.png', dpi=160)
