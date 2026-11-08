"""Étape 1 : trouver, charger et contrôler les couches haies (lignes) et zones boisées (surfaces).

Les fichiers sont cherchés dans un dossier (par défaut 02_donnees/brut/) : tout .shp ou .gpkg dont le
chemin contient l'année (1947, 2010, 2016…). Le type de géométrie décide : lignes = haies, surfaces = bois.
Exemple qui marche : brut/H11_haies_1947/xxx.shp et brut/H11_zones_boisees_1947/yyy.shp.
Les noms exacts des fichiers H11 ne sont pas imposés (ils sont chez Rayan, non versionnés).
"""
import re
from pathlib import Path

import geopandas as gpd
import pandas as pd


def trouver_fichiers(racine, annees):
    """Renvoie {annee: [chemins]} pour les .shp / .gpkg dont le chemin contient l'année."""
    racine = Path(racine)
    trouves = {a: [] for a in annees}
    for f in sorted(list(racine.rglob("*.shp")) + list(racine.rglob("*.gpkg"))):
        rel = str(f.relative_to(racine))
        for a in annees:
            if re.search(rf"(?<!\d){a}(?!\d)", rel):
                trouves[a].append(f)
    return trouves


def _type_geom(gdf):
    types = set(gdf.geom_type.dropna().unique())
    if types <= {"LineString", "MultiLineString"}:
        return "lignes"
    if types <= {"Polygon", "MultiPolygon"}:
        return "surfaces"
    return "mixte:" + ",".join(sorted(types))


def _col(gdf, nom):
    """Trouve une colonne sans tenir compte de la casse (Nature / NATURE / nature)."""
    for c in gdf.columns:
        if c.lower() == nom.lower():
            return c
    return None


def controler(gdf, nom):
    """Fiche de contrôle factuelle d'une couche (rien n'est corrigé en silence)."""
    r = {
        "couche": nom,
        "objets": int(len(gdf)),
        "crs": str(gdf.crs) if gdf.crs else "ABSENT",
        "geometries_vides": int(gdf.geometry.is_empty.sum() + gdf.geometry.isna().sum()),
        "geometries_invalides": int((~gdf.geometry.is_valid).sum()),
        "doublons_exacts": int(gdf.geometry.apply(lambda g: g.wkb if g is not None else None).duplicated().sum()),
    }
    if _type_geom(gdf) == "lignes":
        r["longueur_km"] = round(float(gdf.length.sum()) / 1000, 1)
        c = _col(gdf, "Longueur")
        if c is not None:
            ratio = (pd.to_numeric(gdf[c], errors="coerce") / gdf.length).median()
            r["ratio_median_champ_longueur_vs_geometrie"] = round(float(ratio), 3)
    else:
        r["surface_ha"] = round(float(gdf.area.sum()) / 1e4, 1)
    c = _col(gdf, "Nature")
    if c is not None:
        r["nature"] = {str(k): int(v) for k, v in gdf[c].value_counts(dropna=False).items()}
    return r


def charger(racine, params, journal=print):
    """Charge les couches de chaque année. Renvoie (couches, rapport).

    couches[annee] = {"haies": GeoDataFrame lignes (Nature filtrée), "bois": GeoDataFrame surfaces}
    """
    epsg = params["epsg_calcul"]
    natures = {n.lower() for n in params["natures_haie"]}
    trouves = trouver_fichiers(racine, params["annees"])
    couches, rapport = {}, {"dossier": str(racine), "couches": [], "alertes": []}
    for annee, chemins in trouves.items():
        lignes, surfaces = [], []
        for f in chemins:
            g = gpd.read_file(f)
            if g.crs is None:
                rapport["alertes"].append(f"{f.name} : pas de projection, Lambert-93 supposé (EPSG:{epsg})")
                g = g.set_crs(epsg)
            elif g.crs.to_epsg() != epsg:
                g = g.to_crs(epsg)
            fiche = controler(g, str(Path(f).relative_to(racine)))
            t = _type_geom(g)
            fiche["type"] = t
            rapport["couches"].append(fiche)
            if t == "lignes":
                lignes.append(g)
            elif t == "surfaces":
                surfaces.append(g)
            else:
                rapport["alertes"].append(f"{f.name} : géométries {t}, couche ignorée")
        if not lignes:
            rapport["alertes"].append(f"{annee} : aucune couche de haies (lignes) trouvée")
            continue
        haies = pd.concat(lignes, ignore_index=True)
        toutes = gpd.GeoDataFrame(haies.copy(), crs=epsg)   # toutes natures, pour le bilan par nature
        c = _col(haies, "Nature")
        if c is not None:
            avant = len(haies)
            haies = haies[haies[c].astype(str).str.lower().isin(natures)]
            journal(f"  {annee} : {len(haies)} haies gardées sur {avant} lignes (Nature ∈ {sorted(natures)})")
        else:
            rapport["alertes"].append(f"{annee} : pas de champ Nature, toutes les lignes sont gardées")
        haies = haies[~haies.geometry.is_empty & haies.geometry.notna()]
        haies = haies.explode(index_parts=False).reset_index(drop=True)
        haies = haies[haies.length > 0].reset_index(drop=True)
        bois = (pd.concat(surfaces, ignore_index=True) if surfaces
                else gpd.GeoDataFrame(geometry=[], crs=epsg))
        if len(bois):
            bois = bois[bois.geometry.notna() & ~bois.geometry.is_empty].copy()
            bois["geometry"] = bois.geometry.make_valid()
            bois = bois.explode(index_parts=False)
            bois = bois[bois.geom_type.isin(["Polygon", "MultiPolygon"])].reset_index(drop=True)
        couches[annee] = {"haies": gpd.GeoDataFrame(haies, crs=epsg),
                          "bois": gpd.GeoDataFrame(bois, crs=epsg), "lignes": toutes}
    for a in params["annees"]:
        if a not in couches:
            rapport["alertes"].append(f"{a} : année absente des données")
    return couches, rapport


def charger_contexte(chemin, epsg):
    """Couche de contexte optionnelle (cours d'eau, routes…). None si non fournie."""
    if not chemin:
        return None
    g = gpd.read_file(chemin)
    g = g.set_crs(epsg) if g.crs is None else g.to_crs(epsg)
    return g[g.geometry.notna() & ~g.geometry.is_empty].reset_index(drop=True)


# Couches du socle de Rayan (02_donnees/preparees/, GeoPackages Lambert-93 produits par
# 03_scripts/preparer_socle.py et harmoniser.py). Clé -> nom de fichier.
COUCHES_SOCLE = {
    "routes": "IGN_troncon_de_route.gpkg",
    "bati": "IGN_batiment.gpkg",
    "eau": "IGN_troncon_hydrographique.gpkg",
    "humides": "humides_emprise.gpkg",
    "mos": "MOS61.gpkg",
    "ign_haie": "IGN_haie.gpkg",
    "site": "site_FR2502014.gpkg",
}


def charger_socle(dossier, params, journal=print):
    """Charge les couches de contexte présentes dans dossier. Renvoie (ctx, rapport).

    Filtres appliqués (et écrits dans le rapport) :
      routes : natures de params["routes_natures_obstacle"], au sol (position 0), en service ;
      eau    : tronçons hydrographiques hors « Conduit buse » ;
      mos    : seulement le champ params["mos_champ"].
    """
    ctx, rapport = {}, {}
    if not dossier:
        return ctx, rapport
    dossier = Path(dossier)
    epsg = params["epsg_calcul"]
    for cle, nom in COUCHES_SOCLE.items():
        f = dossier / nom
        if not f.exists():
            rapport[cle] = "absent"
            continue
        cols = [params["mos_champ"]] if cle == "mos" else None
        g = gpd.read_file(f, columns=cols) if cols else gpd.read_file(f)
        g = g.set_crs(epsg) if g.crs is None else g.to_crs(epsg)
        n0 = len(g)
        if cle == "routes":
            g = g[g["nature"].isin(params["routes_natures_obstacle"])
                  & (g["position_par_rapport_au_sol"].astype(str) == "0")
                  & (g["etat_de_l_objet"] == "En service")]
        elif cle == "eau" and "nature" in g.columns:
            g = g[g["nature"] != "Conduit buse"]
        g = g[g.geometry.notna() & ~g.geometry.is_empty].reset_index(drop=True)
        ctx[cle] = g
        rapport[cle] = {"fichier": nom, "objets_lus": n0, "objets_gardes": len(g)}
        journal(f"  contexte {cle} : {len(g)} objets gardés sur {n0} ({nom})")
    return ctx, rapport
