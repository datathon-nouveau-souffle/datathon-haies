#!/usr/bin/env python3
"""profil_donnees.py - Datathon Normandie 2026, projet haies.

Lit tous les fichiers deposes dans  <racine>/brut/<id_jeu>/  et produit, dans <racine>/profil/ :
  - fiches_jeux.csv / fiches_jeux.md : une fiche de controle par jeu (et par couche)
  - zones_classement.csv            : classement de mailles de 5 km par qualite/completude des donnees

Usage :  python3 profil_donnees.py --racine 02_donnees [--maille 5000] [--tol 5] [--trou-max 50]

Dossier d'un jeu : brut/H5/  contient le(s) fichier(s) d'origine + (optionnel) meta.json :
  {"id":"H5","nom":"BD Haie nationale","role":"haie","licence":"Licence Ouverte 2.0",
   "licence_lue":true,"filiation":"BD TOPO + RPG","millesime":"2022"}
role = haie | foret | routes | bati | eau | ocsol | habitat | autre (sinon deduit du nom).
Options meta.json : "roles_par_motif": {"zboisees":"foret","haies":"haie"} (role selon le nom du fichier) ; "historique": true (jeu a plusieurs millesimes).
Sans meta.json ou sans licence_lue=true, le jeu est signale "NON UTILISABLE (licence non lue)".

Limites assumees (a dire au jury) :
  - le classement des mailles se fait sur le CENTROIDE de chaque objet (approximation, pas de decoupage) ;
  - les chiffres de "trous" supposent des lignes de haies ; ils comptent aussi les vraies extremites de haies ;
  - aucun fichier reel n'a servi a tester ce script (test sur donnees synthetiques uniquement).
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import geopandas as gpd
from shapely.geometry import Point
from shapely.strtree import STRtree

CRS_M = "EPSG:2154"  # Lambert-93, metres
VECT_EXT = {".shp", ".geojson", ".gpkg", ".json"}
ROLES = ["haie", "foret", "routes", "bati", "eau", "ocsol", "habitat"]
ROLE_HINTS = {
    "haie": ["haie", "bocage", "h3", "h5", "h6", "h7", "h11", "hedge"],
    "foret": ["foret", "forêt", "bd_foret", "wood", "boise"],
    "routes": ["route", "troncon_de_route", "road"],
    "bati": ["batiment", "bati", "building"],
    "eau": ["cours_d_eau", "hydro", "eau", "river", "troncon_hydro"],
    "ocsol": ["ocs", "occupation", "oscom", "clc", "corine", "rpg"],
    "habitat": ["habitat", "natura", "znieff", "srce", "tvb"],
}


def guess_role(*names):
    txt = " ".join(n.lower() for n in names if n)
    for role, hints in ROLE_HINTS.items():
        if any(h in txt for h in hints):
            return role
    return "autre"


def read_layers(path: Path):
    """Rend une liste de (nom_couche, GeoDataFrame). Les couches illisibles sont ignorees avec un message."""
    out = []
    try:
        import pyogrio
        layers = [l[0] for l in pyogrio.list_layers(path)]
    except Exception:
        layers = [None]
    for lay in layers:
        try:
            g = gpd.read_file(path, layer=lay) if lay else gpd.read_file(path)
            if "geometry" in g and len(g) and g.geometry.notna().any():
                out.append((lay or path.stem, g))
        except Exception as e:  # noqa: BLE001
            print(f"  ! lecture impossible {path.name} [{lay}] : {e}", file=sys.stderr)
    return out


def geom_kind(g):
    t = set(g.geom_type.dropna().unique())
    if t <= {"LineString", "MultiLineString"}:
        return "ligne"
    if t <= {"Polygon", "MultiPolygon"}:
        return "surface"
    if t <= {"Point", "MultiPoint"}:
        return "point"
    return "mixte:" + "/".join(sorted(t))


def gap_report(lines_m: gpd.GeoDataFrame, tol: float, trou_max: float, max_pts=50000):
    """Extremites de lignes : raccordees (<=tol m d'une autre ligne), trou franchissable (tol<d<=trou_max), libres."""
    geoms = []
    for geom in lines_m.geometry:
        if geom is None or geom.is_empty:
            continue
        parts = list(geom.geoms) if geom.geom_type == "MultiLineString" else [geom]
        geoms.extend(p for p in parts if p.length > 0)
    if not geoms:
        return {}
    tree = STRtree(geoms)
    ends = []
    for i, ln in enumerate(geoms):
        c = list(ln.coords)
        ends.append((i, Point(c[0])))
        ends.append((i, Point(c[-1])))
    if len(ends) > max_pts:
        rng = np.random.default_rng(0)
        ends = [ends[k] for k in rng.choice(len(ends), max_pts, replace=False)]
    connected = gap = free = 0
    gap_d = []
    for i, p in ends:
        idx = tree.query(p.buffer(trou_max))
        dmin = min((p.distance(geoms[j]) for j in idx if j != i), default=np.inf)
        if dmin <= tol:
            connected += 1
        elif dmin <= trou_max:
            gap += 1
            gap_d.append(dmin)
        else:
            free += 1
    n = len(ends)
    return {
        "extremites_testees": n,
        "part_raccordees": round(connected / n, 3),
        "part_trous_franchissables": round(gap / n, 3),
        "part_libres": round(free / n, 3),
        "trou_median_m": round(float(np.median(gap_d)), 1) if gap_d else None,
        "tol_m": tol,
        "trou_max_m": trou_max,
    }


def profile(name, g, role, tol, trou_max):
    kind = geom_kind(g)
    crs = str(g.crs) if g.crs else "AUCUN"
    fiche = {"couche": name, "role": role, "type_geom": kind, "nb_objets": len(g), "crs_origine": crs,
             "geom_invalides": int((~g.geometry.is_valid).sum())}
    if g.crs is None:
        fiche["alerte"] = "pas de CRS : impossible de projeter"
        return fiche, None
    gm = g.to_crs(CRS_M)
    wgs = g.to_crs(4326).total_bounds
    fiche["emprise_wgs84"] = [round(float(x), 4) for x in wgs]
    cols = [c for c in g.columns if c != "geometry"]
    fiche["nb_champs"] = len(cols)
    fiche["champs"] = ", ".join(cols[:40])
    if cols:
        vides = g[cols].isna().mean().round(2)
        fiche["champs_>50%_vides"] = ", ".join(vides[vides > 0.5].index[:15])
    if kind == "ligne":
        fiche["longueur_totale_km"] = round(float(gm.length.sum()) / 1000, 1)
        if role == "haie":  # trous uniquement pour les haies (sinon chiffres trompeurs sur routes, eau...)
            fiche.update(gap_report(gm, tol, trou_max))
    elif kind == "surface":
        fiche["surface_totale_ha"] = round(float(gm.area.sum()) / 1e4, 1)
    date_cols = [c for c in cols if any(k in c.lower() for k in ["date", "annee", "année", "millesime", "an_"])]
    if date_cols:
        fiche["champs_date"] = ", ".join(date_cols[:8])
    return fiche, gm


def cell_ids(xy, maille):
    return (np.floor(xy[:, 0] / maille).astype(int), np.floor(xy[:, 1] / maille).astype(int))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--racine", default="02_donnees")
    ap.add_argument("--maille", type=float, default=5000.0)
    ap.add_argument("--tol", type=float, default=5.0)
    ap.add_argument("--trou-max", type=float, default=50.0)
    a = ap.parse_args()
    brut = Path(a.racine) / "brut"
    out = Path(a.racine) / "profil"
    out.mkdir(parents=True, exist_ok=True)
    if not brut.exists():
        sys.exit(f"Dossier absent : {brut}")

    fiches, cellules = [], []
    for d in sorted(p for p in brut.iterdir() if p.is_dir()):
        meta = {}
        mp = d / "meta.json"
        if mp.exists():
            meta = json.loads(mp.read_text(encoding="utf-8"))
        files = [f for f in d.rglob("*") if f.suffix.lower() in VECT_EXT and f.name != "meta.json"]
        poids = round(sum(f.stat().st_size for f in d.rglob("*") if f.is_file()) / 1e6, 2)
        if not files:
            fiches.append({"jeu": d.name, "alerte": "aucun fichier vectoriel lisible", "poids_mo": poids})
            continue
        for f in files:
            for lay, g in read_layers(f):
                role = meta.get("role") or guess_role(d.name, f.stem, lay)
                for motif, r in (meta.get("roles_par_motif") or {}).items():  # ex. {"zboisees":"foret","haies":"haie"}
                    if motif.lower() in f.stem.lower():
                        role = r
                fiche, gm = profile(lay, g, role, a.tol, a.trou_max)
                lic_ok = bool(meta.get("licence_lue"))
                fiche.update({"jeu": d.name, "fichier": f.name, "poids_mo": poids,
                             "licence": meta.get("licence", "NON RENSEIGNEE"),
                              "filiation": meta.get("filiation", "?"), "millesime": meta.get("millesime", "?"),
                              "utilisable": "oui" if lic_ok else "NON (licence non lue)"})
                fiches.append(fiche)
                if gm is None or role not in ROLES or not lic_ok:
                    continue  # seuls les jeux a licence lue entrent dans le classement
                cen = gm.geometry.centroid
                xy = np.c_[cen.x.values, cen.y.values]
                cx, cy = cell_ids(xy, a.maille)
                if geom_kind(g) == "ligne":
                    val = gm.length.values
                elif geom_kind(g) == "surface":
                    val = gm.area.values
                else:
                    val = np.ones(len(gm))
                df = pd.DataFrame({"cx": cx, "cy": cy, "val": val, "role": role, "jeu": d.name, "hist": bool(meta.get("historique"))})
                cellules.append(df)

    fdf = pd.DataFrame(fiches)
    fdf.to_csv(out / "fiches_jeux.csv", index=False)
    with open(out / "fiches_jeux.md", "w", encoding="utf-8") as fh:
        fh.write("# Fiches de controle des jeux\n\n")
        for _, r in fdf.iterrows():
            fh.write(f"## {r.get('jeu')} / {r.get('couche', '')}  -> {r.get('utilisable', '')}\n")
            for k, v in r.dropna().items():
                if k not in ("jeu", "couche"):
                    fh.write(f"- {k} : {v}\n")
            fh.write("\n")

    if cellules:
        cdf = pd.concat(cellules)
        piv = cdf.pivot_table(index=["cx", "cy"], columns="role", values="val", aggfunc="sum", fill_value=0.0)
        for r in ROLES:
            if r not in piv:
                piv[r] = 0.0
        piv["nb_roles_presents"] = (piv[ROLES] > 0).sum(axis=1)
        piv["haie_m_par_km2"] = (piv["haie"] / ((a.maille / 1000) ** 2)).round(0)
        has_hist = cdf[cdf["hist"]].groupby(["cx", "cy"]).size()  # jeu marqué "historique": true dans son meta.json
        piv["histo_H11"] = piv.index.map(lambda k: k in has_hist.index)
        piv = piv.reset_index()
        piv["x_centre_l93"] = (piv.cx + 0.5) * a.maille
        piv["y_centre_l93"] = (piv.cy + 0.5) * a.maille
        pts = gpd.GeoSeries([Point(x, y) for x, y in zip(piv.x_centre_l93, piv.y_centre_l93)], crs=CRS_M).to_crs(4326)
        piv["lon"] = pts.x.round(4)
        piv["lat"] = pts.y.round(4)
        piv = piv.sort_values(["nb_roles_presents", "histo_H11", "haie_m_par_km2"], ascending=False)
        piv.to_csv(out / "zones_classement.csv", index=False)
        print(f"\nTop 10 mailles ({a.maille/1000:.0f} km) :")
        print(piv.head(10)[["lon", "lat", "nb_roles_presents", "histo_H11", "haie_m_par_km2"]].to_string(index=False))
    else:
        print("Aucun jeu a licence lue (meta.json) exploitable pour le classement.")
    print(f"\nFiches : {out/'fiches_jeux.md'}")


if __name__ == "__main__":
    main()
