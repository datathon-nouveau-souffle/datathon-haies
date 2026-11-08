"""Recrée la carte : python dessiner.py DOSSIER_SORTIES IMAGE.png."""
import os, sys, json
from pathlib import Path
os.environ.setdefault('MPLCONFIGDIR', '/tmp/datathon-mpl')
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import geopandas as gpd

r = Path(sys.argv[1])
d = json.loads((r/'diagnostic.json').read_text())
g = gpd.read_file(r/'reseau.gpkg', layer='haies_contacts_exacts')
b = gpd.read_file(r/'reseau.gpkg', layer='boisements')
fig, axes = plt.subplots(1, 2, figsize=(15, 6), layout='constrained')
b.plot(ax=axes[0], color='#bacf9a')
g.plot(ax=axes[0], color='#34754a', linewidth=.3)
axes[0].set(title=f'H11 2016 : {len(g):,} haies et {len(b)} boisements', xlabel='Lambert-93, mètres')
axes[0].ticklabel_format(style='plain', useOffset=False)
axes[0].tick_params(labelsize=7)
for cr, label in [(False, 'Haies seules + bois'), (True, 'Haies + CR + bois')]:
    rows = [x for x in d['sensibilite'] if x['CR_inclus_comme_connecteurs'] == cr]
    axes[1].plot([x['tolerance_m'] for x in rows], [x['composantes'] for x in rows], marker='o', label=label)
axes[1].set(xlabel='Tolérance testée (m), sans interprétation écologique', ylabel='Nombre de composantes', title='Sensibilité du graphe de contacts entre objets')
axes[1].legend()
axes[1].grid(alpha=.2)
fig.suptitle('Diagnostic structurel réel — aucun dPC, aucune distance de dispersion validée')
fig.savefig(sys.argv[2], dpi=130)
