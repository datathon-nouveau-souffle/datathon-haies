"""Étape 6 : export GeoJSON complet (WGS84) + données compactes de la carte statique.

GeoJSON : tous les objets et toutes les colonnes, pour QGIS ou la réutilisation.
Carte (`carte/donnees.js`) : format compact maison pour la sobriété — coordonnées en entiers
(degrés × 10^5 ≈ 1 m) codées en différences, propriétés en colonnes, et seulement les objets utiles
(haies classées pour « préserver », liaisons à gain positif pour « restaurer »). La carte les
redécode en GeoJSON au chargement.
"""
import json
import shutil
from pathlib import Path

import numpy as np
import pandas as pd
from shapely import set_precision

ICI = Path(__file__).parent
ECHELLE = 10 ** 5


def alleger(gdf, params):
    """Simplifie en Lambert-93, passe en WGS84, arrondit les coordonnées."""
    g = gdf.copy()
    if params["simplification_m"]:
        g["geometry"] = g.geometry.simplify(params["simplification_m"], preserve_topology=True)
    g = g.to_crs(4326)
    g["geometry"] = set_precision(g.geometry.values, 10 ** -params["decimales_geojson"])
    return g[~g.geometry.is_empty]


def _json_defaut(o):
    if isinstance(o, np.integer):
        return int(o)
    if isinstance(o, np.floating):
        return None if np.isnan(o) else float(o)
    if isinstance(o, (Path, pd.Timestamp)):
        return str(o)
    if o is pd.NA:
        return None
    raise TypeError(type(o))


def ecrire_geojson(gdf, chemin, params):
    g = alleger(gdf, params)
    chemin.parent.mkdir(parents=True, exist_ok=True)
    chemin.write_text(g.to_json(drop_id=True, ensure_ascii=False), encoding="utf-8")
    return g


def _coder_anneau(coords):
    a = np.round(np.asarray(coords)[:, :2] * ECHELLE).astype(np.int64)
    d = np.vstack([a[:1], np.diff(a, axis=0)])
    return d.ravel().tolist()


def _coder_geom(g):
    t = g.geom_type
    if t == "LineString":
        return [_coder_anneau(g.coords)]
    if t == "MultiLineString":
        return [_coder_anneau(p.coords) for p in g.geoms]
    if t == "Polygon":
        return [[_coder_anneau(g.exterior.coords)] + [_coder_anneau(r.coords) for r in g.interiors]]
    if t == "MultiPolygon":
        return [_coder_geom(p)[0] for p in g.geoms]
    return []


def couche_compacte(gdf, params, colonnes=()):
    """{"t": "L"|"P", "g": [géométries codées], "p": {colonne: [valeurs]}}."""
    if gdf is None or len(gdf) == 0:
        return {"t": "L", "g": [], "p": {}}
    g = alleger(gdf, params)
    poly = g.geom_type.isin(["Polygon", "MultiPolygon"]).any()
    p = {}
    for c in colonnes:
        if c in g.columns:
            v = g[c].astype(object).where(g[c].notna(), None).tolist()
            p[c] = [float(x) if isinstance(x, (np.floating, float)) and x is not None else
                    (int(x) if isinstance(x, (np.integer,)) else x) for x in v]
    return {"t": "P" if poly else "L", "g": [_coder_geom(x) for x in g.geometry], "p": p}


def _ecrire_js(chemin, carte):
    js = "window.DONNEES_HAIES = " + json.dumps(carte, ensure_ascii=False, separators=(",", ":"),
                                                  default=_json_defaut) + ";\n"
    chemin.write_text(js, encoding="utf-8")


def exporter(sortie, couches, disparues, preserver, restaurer, resume, params, grille_evo=None):
    """Écrit sortie/*.geojson, *.csv, resume.json, carte/index.html + carte/donnees.js."""
    sortie = Path(sortie)
    sortie.mkdir(parents=True, exist_ok=True)
    a_act, a_anc = params["annee_actuelle"], params["annee_ancienne"]
    carte = {"meta": resume, "couches": {}}
    C = carte["couches"]
    wkb_disp = set(disparues.geometry.apply(lambda g: g.wkb)) if disparues is not None else set()
    for annee, c in couches.items():
        h = c["haies"][["geometry"]].copy()
        if annee == a_anc:
            h["disparue"] = c["haies"].geometry.apply(lambda g: int(g.wkb in wkb_disp))
        if annee != a_act:
            ecrire_geojson(h, sortie / f"haies_{annee}.geojson", params)
            C[f"haies_{annee}"] = couche_compacte(h, params, ["disparue"])
        if len(c["bois"]):
            ecrire_geojson(c["bois"][["geometry"]], sortie / f"bois_{annee}.geojson", params)
            C[f"bois_{annee}"] = couche_compacte(c["bois"][["geometry"]], params)
    ecrire_geojson(preserver, sortie / f"preserver_haies_{a_act}.geojson", params)
    C[f"haies_{a_act}"] = couche_compacte(preserver[["geometry"]], params)
    cols_p = [c for c in preserver.columns if c != "geometry"]
    C["preserver"] = couche_compacte(preserver[preserver["rang"].notna()], params, cols_p)
    if len(restaurer):
        ecrire_geojson(restaurer, sortie / "restaurer_liaisons.geojson", params)
        cols_r = [c for c in restaurer.columns if c != "geometry"]
        C["restaurer"] = couche_compacte(restaurer[restaurer["rang"].notna()], params, cols_r)
    else:
        C["restaurer"] = couche_compacte(None, params)
    if grille_evo is not None and len(grille_evo):
        ecrire_geojson(grille_evo, sortie / "evolution_mailles.geojson", params)
        C["grille"] = couche_compacte(grille_evo, params, [c for c in grille_evo.columns if c not in ("geometry",)])
    preserver.drop(columns="geometry").to_csv(sortie / f"preserver_haies_{a_act}.csv", index=False)
    if len(restaurer):
        restaurer.drop(columns="geometry").to_csv(sortie / "restaurer_liaisons.csv", index=False)

    dossier_carte = sortie / "carte"
    dossier_carte.mkdir(exist_ok=True)
    shutil.copy(ICI / "carte" / "index.html", dossier_carte / "index.html")
    _ecrire_js(dossier_carte / "donnees.js", carte)
    poids = {f.name: f.stat().st_size for f in sorted(sortie.glob("*.geojson"))}
    poids["carte/donnees.js"] = (dossier_carte / "donnees.js").stat().st_size
    poids["carte/index.html"] = (dossier_carte / "index.html").stat().st_size
    resume["poids_octets"] = poids
    resume["poids_carte_octets"] = poids["carte/donnees.js"] + poids["carte/index.html"]
    (sortie / "resume.json").write_text(json.dumps(resume, ensure_ascii=False, indent=2, default=_json_defaut),
                                        encoding="utf-8")
    _ecrire_js(dossier_carte / "donnees.js", carte)          # avec le poids final, affiché en pied de page
    return poids
