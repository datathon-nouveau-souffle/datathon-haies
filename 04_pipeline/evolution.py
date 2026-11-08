"""Évolution du réseau de haies entre les années (km par nature, flux, carte par maille).

Faits mesurés sur les couches telles qu'elles sont livrées. Une haie « apparue » en 2010 peut être
une plantation, une repousse ou une différence de photo-interprétation (images 1947 en noir et
blanc) : les gains sont donc à lire avec prudence [Inférence].
"""
import geopandas as gpd
import numpy as np
import pandas as pd
from shapely.geometry import box


def _col(gdf, nom):
    return next((c for c in gdf.columns if c.lower() == nom), None)


def bilan(couches_brutes, disparues, params):
    """couches_brutes[annee] = {"lignes": toutes les lignes (toutes natures), "bois": surfaces}."""
    out = {"km_par_nature": {}, "bois_ha": {}}
    for a, c in couches_brutes.items():
        g = c["lignes"]
        n = g[_col(g, "nature")].astype(str).str.lower() if _col(g, "nature") else pd.Series("haie", index=g.index)
        out["km_par_nature"][str(a)] = {k: round(float(g[n == k].length.sum()) / 1000, 1) for k in sorted(n.unique())}
        out["bois_ha"][str(a)] = round(float(c["bois"].area.sum()) / 1e4, 1) if len(c["bois"]) else 0.0
    nat = {n.lower() for n in params["natures_haie"]}
    km = {a: sum(v for k, v in d.items() if k in nat) for a, d in out["km_par_nature"].items()}
    out["km_haies"] = km
    a0, a1 = str(params["annee_ancienne"]), str(params["annee_actuelle"])
    if a0 in km and a1 in km and km[a0]:
        out["variation_nette_km"] = round(km[a1] - km[a0], 1)
        out["variation_nette_pct"] = round(100 * (km[a1] - km[a0]) / km[a0], 1)
    if disparues is not None and len(disparues):
        d = pd.to_numeric(disparues[_col(disparues, "annee_disp")], errors="coerce") if _col(disparues, "annee_disp") else None
        out["disparues_km"] = round(float(disparues.length.sum()) / 1000, 1)
        if d is not None:
            out["disparues_km_par_date"] = {str(int(k)) if pd.notna(k) else "vide": round(float(disparues[d == k].length.sum()) / 1000, 1)
                                            for k in d.dropna().unique()}
    # haies de l'année actuelle apparues après l'année ancienne (champ annee_appa)
    g1 = couches_brutes.get(params["annee_actuelle"], {}).get("haies")
    if g1 is not None and _col(g1, "annee_appa"):
        ap = pd.to_numeric(g1[_col(g1, "annee_appa")], errors="coerce")
        out["apparues_km_par_date"] = {str(int(k)): round(float(g1[ap == k].length.sum()) / 1000, 1)
                                       for k in sorted(ap.dropna().unique()) if k > params["annee_ancienne"]}
    return out


def grille(haies_par_annee, params, emprise=None):
    """Longueur de haies par maille et par année, variation ancienne → actuelle (%)."""
    t = params["maille_evolution_m"]
    toutes = pd.concat([g.geometry for g in haies_par_annee.values()])
    x0, y0, x1, y1 = toutes.total_bounds
    x0, y0 = np.floor(x0 / t) * t, np.floor(y0 / t) * t
    cells = [box(x, y, x + t, y + t) for x in np.arange(x0, x1, t) for y in np.arange(y0, y1, t)]
    G = gpd.GeoDataFrame({"maille": range(len(cells))}, geometry=cells, crs=toutes.crs)
    for a, h in haies_par_annee.items():
        inter = gpd.overlay(h[["geometry"]], G, how="intersection", keep_geom_type=True)
        inter["L"] = inter.length
        G[f"km_{a}"] = G["maille"].map(inter.groupby("maille")["L"].sum() / 1000).fillna(0).round(2)
    a0, a1 = params["annee_ancienne"], params["annee_actuelle"]
    G = G[(G[f"km_{a0}"] > 0) | (G[f"km_{a1}"] > 0)].copy()
    G["variation_km"] = (G[f"km_{a1}"] - G[f"km_{a0}"]).round(2)
    G["variation_pct"] = np.where(G[f"km_{a0}"] > 0, 100 * G["variation_km"] / G[f"km_{a0}"], np.nan).round(1)
    # les mailles du bord, peu couvertes par la zone d'étude, donnent des pourcentages trompeurs
    G["maille_complete"] = (G[f"km_{a0}"] >= 2.0).astype(int)
    return G.reset_index(drop=True)
