"""Étape 4 : export GeoJSON (WGS84, coordonnées arrondies) et données de la carte statique."""
import json
import shutil
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd

ICI = Path(__file__).parent


def alleger(gdf, params):
    """Simplifie en Lambert-93, passe en WGS84, arrondit les coordonnées."""
    g = gdf.copy()
    if params["simplification_m"]:
        g["geometry"] = g.geometry.simplify(params["simplification_m"], preserve_topology=True)
    g = g.to_crs(4326)
    from shapely import set_precision
    g["geometry"] = set_precision(g.geometry.values, 10 ** -params["decimales_geojson"])
    return g[~g.geometry.is_empty]


def _vers_dict(gdf):
    """FeatureCollection compacte (dict) ; types numpy convertis."""
    d = json.loads(gdf.to_json(drop_id=True))
    return d


def ecrire_geojson(gdf, chemin, params):
    g = alleger(gdf, params)
    chemin.parent.mkdir(parents=True, exist_ok=True)
    with open(chemin, "w", encoding="utf-8") as f:
        json.dump(_vers_dict(g), f, ensure_ascii=False, separators=(",", ":"))
    return g


def _json_defaut(o):
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.floating,)):
        return float(o)
    if isinstance(o, Path):
        return str(o)
    raise TypeError(type(o))


def exporter(sortie, couches, disparues, preserver, restaurer, resume, params):
    """Écrit sortie/*.geojson, sortie/resume.json, sortie/carte/index.html + donnees.js."""
    sortie = Path(sortie)
    sortie.mkdir(parents=True, exist_ok=True)
    poids = {}
    carte = {"meta": resume, "annees": {}, "bois": {}}
    a_act = params["annee_actuelle"]
    for annee, c in couches.items():
        h = c["haies"][["geometry"]].copy()
        if annee == params["annee_ancienne"] and disparues is not None:
            # marque les haies disparues (appariement par géométrie exacte avec la sélection)
            wkb = set(disparues.geometry.apply(lambda g: g.wkb))
            h["disparue"] = c["haies"].geometry.apply(lambda g: int(g.wkb in wkb))
        if annee != a_act:
            g = ecrire_geojson(h, sortie / f"haies_{annee}.geojson", params)
            carte["annees"][str(annee)] = _vers_dict(g)
        if len(c["bois"]):
            g = ecrire_geojson(c["bois"][["geometry"]], sortie / f"bois_{annee}.geojson", params)
            carte["bois"][str(annee)] = _vers_dict(g)
    g = ecrire_geojson(preserver, sortie / f"preserver_haies_{a_act}.geojson", params)
    carte["preserver"] = _vers_dict(g)
    g = ecrire_geojson(restaurer, sortie / "restaurer_liaisons.geojson", params)
    carte["restaurer"] = _vers_dict(g)
    for f in sorted(sortie.glob("*.geojson")):
        poids[f.name] = f.stat().st_size
    preserver.drop(columns="geometry").to_csv(sortie / f"preserver_haies_{a_act}.csv", index=False)
    if len(restaurer):
        restaurer.drop(columns="geometry").to_csv(sortie / "restaurer_liaisons.csv", index=False)

    dossier_carte = sortie / "carte"
    dossier_carte.mkdir(exist_ok=True)
    shutil.copy(ICI / "carte" / "index.html", dossier_carte / "index.html")
    js = "window.DONNEES_HAIES = " + json.dumps(carte, ensure_ascii=False, separators=(",", ":"),
                                                  default=_json_defaut) + ";\n"
    (dossier_carte / "donnees.js").write_text(js, encoding="utf-8")
    poids["carte/donnees.js"] = (dossier_carte / "donnees.js").stat().st_size
    poids["carte/index.html"] = (dossier_carte / "index.html").stat().st_size
    resume["poids_octets"] = poids
    with open(sortie / "resume.json", "w", encoding="utf-8") as f:
        json.dump(resume, f, ensure_ascii=False, indent=2, default=_json_defaut)
    # le poids final est réinjecté dans la carte (affiché en pied de page)
    carte["meta"] = resume
    js = "window.DONNEES_HAIES = " + json.dumps(carte, ensure_ascii=False, separators=(",", ":"),
                                                  default=_json_defaut) + ";\n"
    (dossier_carte / "donnees.js").write_text(js, encoding="utf-8")
    return poids
