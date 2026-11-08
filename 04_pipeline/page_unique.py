"""Assemble la carte en UN seul fichier HTML (données et feuille de style Leaflet incluses).

Utile pour l'envoyer ou la publier là où les fichiers à côté (donnees.js) ne suivent pas.
  python 04_pipeline/page_unique.py SORTIE/carte page.html [--css leaflet.css]
Sans --css, la feuille de style Leaflet reste chargée depuis cdnjs.
"""
import argparse
from pathlib import Path

LIEN_CSS = '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">'

ap = argparse.ArgumentParser()
ap.add_argument("dossier_carte"); ap.add_argument("sortie"); ap.add_argument("--css")
a = ap.parse_args()
d = Path(a.dossier_carte)
h = (d / "index.html").read_text(encoding="utf-8")
js = (d / "donnees.js").read_text(encoding="utf-8").replace("</", "<\\/")
h = h.replace('<script src="donnees.js"></script>', "<script>" + js + "</script>")
if a.css:
    h = h.replace(LIEN_CSS, "<style>" + Path(a.css).read_text(encoding="utf-8") + "</style>")
Path(a.sortie).write_text(h, encoding="utf-8")
print(f"{a.sortie} : {len(h.encode()) / 1e6:.2f} Mo")
