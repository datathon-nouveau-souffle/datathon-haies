"""Jeu de données FICTIF pour tester le pipeline sans les fichiers H11.

AUCUNE donnée réelle : un bocage en grille tiré au hasard (graine fixe), placé en Lambert-93 près de
la zone pilote uniquement pour que le fond de carte soit plausible. Même structure que H11 :
un shapefile de haies (lignes) et un de zones boisées (surfaces) par année, champs id, Longueur,
Nature, annee_appa, annee_disp. Tous les noms de fichiers contiennent « FICTIF ».
"""
import random
import shutil
from pathlib import Path

import geopandas as gpd
from shapely.geometry import LineString, box

L93 = 2154
X0, Y0 = 497000.0, 6849000.0          # coin sud-ouest (Lambert-93), choisi arbitrairement


def generer(dossier, graine=7, nx_=16, ny_=11):
    """Écrit les shapefiles FICTIFS dans dossier ; renvoie (chemin_eau, chemin_routes)."""
    rnd = random.Random(graine)
    dossier = Path(dossier)
    if dossier.exists():
        shutil.rmtree(dossier)
    dossier.mkdir(parents=True)
    (dossier / "LISEZMOI_FICTIF.txt").write_text(
        "Données FICTIVES générées par 04_pipeline/fictif.py. Aucune valeur réelle. Ne pas citer.\n",
        encoding="utf-8")

    xs = [X0]
    for _ in range(nx_):
        xs.append(xs[-1] + rnd.uniform(120, 210))
    ys = [Y0]
    for _ in range(ny_):
        ys.append(ys[-1] + rnd.uniform(110, 190))
    pts = {(i, j): (xs[i] + rnd.uniform(-15, 15), ys[j] + rnd.uniform(-15, 15))
           for i in range(nx_ + 1) for j in range(ny_ + 1)}

    # zones boisées : quelques blocs de parcelles ; elles s'agrandissent un peu (friches) après 1947
    blocs = [(1, 1, 3, 3), (11, 7, 14, 10), (12, 1, 14, 3), (5, 8, 7, 10), (7, 4, 8, 5),
             (2, 7, 3, 8), (9, 9, 10, 10), (15, 5, 16, 6), (4, 0, 5, 1), (13, 4, 14, 5)]
    cellules_bois = {(i, j) for (a, b, c, d) in blocs for i in range(a, c) for j in range(b, d)}

    def poly(bloc, marge):
        a, b, c, d = bloc
        return box(xs[a] - marge, ys[b] - marge, xs[c] + marge, ys[d] + marge)

    # côtés de parcelles = haies potentielles
    cotes = []
    for i in range(nx_ + 1):
        for j in range(ny_):
            cotes.append(((i, j), (i, j + 1)))
    for i in range(nx_):
        for j in range(ny_ + 1):
            cotes.append(((i, j), (i + 1, j)))

    def dans_bois(c):
        (i1, j1), (i2, j2) = c
        voisins = ([(i1 - 1, j1), (i1, j1)] if i1 == i2 else [(i1, j1 - 1), (i1, j1)])
        return all(v in cellules_bois for v in voisins)

    # remembrement fictif : deux secteurs perdent beaucoup de haies entre 1947 et 2010
    secteurs_remembres = [box(xs[3], ys[3], xs[7], ys[7]), box(xs[9], ys[2], xs[12], ys[6])]

    haies = []
    for c in cotes:
        if dans_bois(c) or rnd.random() > 0.85:
            continue
        (p, q) = pts[c[0]], pts[c[1]]
        if rnd.random() < 0.2:              # petite lacune aux extrémités (comme sur les vrais fichiers)
            r = rnd.uniform(1, 4) / max(1.0, LineString([p, q]).length)
            p = (p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r)
        ligne = LineString([p, ((p[0] + q[0]) / 2 + rnd.uniform(-4, 4), (p[1] + q[1]) / 2 + rnd.uniform(-4, 4)), q])
        remembre = any(s.contains(ligne.centroid) for s in secteurs_remembres)
        u = rnd.random()
        if remembre and u < 0.6:
            disp = 2010
        elif u < 0.10:
            disp = 2010
        elif u < 0.15:
            disp = 2016
        else:
            disp = 0
        haies.append({"geometry": ligne, "annee_disp": disp, "annee_appa": 0,
                      "Nature": "CR" if rnd.random() < 0.04 else "haie"})
    # quelques haies plantées après 1947
    for _ in range(12):
        c = rnd.choice(cotes)
        haies.append({"geometry": LineString([pts[c[0]], pts[c[1]]]).parallel_offset(6),
                      "annee_disp": 0, "annee_appa": 2010, "Nature": "haie"})

    for annee in (1947, 2010, 2016):
        lignes = []
        for k, h in enumerate(haies):
            present = (h["annee_appa"] <= annee) and (h["annee_disp"] == 0 or h["annee_disp"] > annee)
            if not present:
                continue
            lignes.append({"id": k + 1, "Longueur": round(h["geometry"].length, 2), "Nature": h["Nature"],
                           "annee_appa": h["annee_appa"], "annee_disp": h["annee_disp"],
                           "geometry": h["geometry"]})
        g = gpd.GeoDataFrame(lignes, crs=L93)
        d = dossier / f"H11_haies_{annee}_FICTIF"
        d.mkdir()
        g.to_file(d / f"haies_{annee}_FICTIF.shp")
        marge = 0 if annee == 1947 else 12
        b = gpd.GeoDataFrame({"id": range(1, len(blocs) + 1), "Nature": "ZB"},
                             geometry=[poly(bl, marge) for bl in blocs], crs=L93)
        d = dossier / f"H11_zones_boisees_{annee}_FICTIF"
        d.mkdir()
        b.to_file(d / f"zones_boisees_{annee}_FICTIF.shp")

    ctx = dossier / "contexte_FICTIF"
    ctx.mkdir()
    riviere = LineString([(xs[0], ys[2]), (xs[4], ys[3] + 40), (xs[8], ys[5]), (xs[12], ys[6] + 30), (xs[-1], ys[8])])
    gpd.GeoDataFrame({"nom": ["ruisseau fictif"]}, geometry=[riviere], crs=L93).to_file(ctx / "cours_eau_FICTIF.gpkg")
    routes = [LineString([(xs[0], ys[6] + 20), (xs[-1], ys[6] - 20)]), LineString([(xs[10] + 25, ys[0]), (xs[10] - 25, ys[-1])])]
    gpd.GeoDataFrame({"nom": ["route fictive 1", "route fictive 2"]}, geometry=routes, crs=L93).to_file(ctx / "routes_FICTIF.gpkg")
    return ctx / "cours_eau_FICTIF.gpkg", ctx / "routes_FICTIF.gpkg"


if __name__ == "__main__":
    import sys
    print(generer(sys.argv[1] if len(sys.argv) > 1 else "brut_FICTIF"))
