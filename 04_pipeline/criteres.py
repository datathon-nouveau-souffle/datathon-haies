"""Étape 3 : volets « préserver » et « restaurer », puis score multicritère paramétrable.

Numéros = critères du Google Doc (00_PROJET_HAIES_reference.md §2). Seuls les critères calculables
avec les données disponibles sont produits ; les autres sont listés comme « non calculés ».
Par défaut, C2 (habitats reliés) et C8 (eau) sont AFFICHÉS mais pas dans le score :
C2 est déjà le poids des nœuds de C1 (double compte), C8 est un service, pas un effet biodiversité
(fichier critères, étape 2). Le paramètre poids_* permet de les y mettre si l'équipe le décide.
"""
import geopandas as gpd
import networkx as nx
import numpy as np
import pandas as pd
from shapely import STRtree
from shapely.ops import unary_union

from graphe import Connectivite, composantes

# nom: (libellé, sens, famille, dans le score par défaut)
CRITERES_PRESERVER = {
    "c1_dpc": ("C1+C3 Connexions perdues si la haie disparaît (dPC, %)", 1, "connexion", True),
    "c3_liaison_unique": ("C3 Liaison unique : sa disparition coupe le réseau (0/1)", 1, "info", False),
    "c2_bois_relie_ha": ("C2 Surface boisée de l'ensemble connecté (ha)", 1, "autre", False),
    "c6_anciennete": ("C6 Haie déjà présente en 1947 (0/1)", 1, "autre", True),
    "c8_eau": ("C8 À moins de X m d'un cours d'eau (0/1)", 1, "autre", False),
}
CRITERES_RESTAURER = {
    "c1_gain": ("C1 Connexions regagnées si on replante (gain de PC, %)", 1, "connexion", True),
    "c9_gain_par_m": ("C9 Gain par mètre replanté (% de PC pour 100 m)", 1, "connexion", True),
    "n_ensembles_relies": ("C3 Nombre d'ensembles de haies reliés", 1, "info", False),
    "c2_bois_relie_ha": ("C2 Surface boisée rendue accessible (ha)", 1, "autre", False),
    "c7_obstacles": ("C7 Routes traversées par le tracé (nombre)", -1, "autre", True),
    "c8_eau": ("C8 À moins de X m d'un cours d'eau (0/1)", 1, "autre", False),
}
NON_CALCULES = {
    "C4 Espèces à enjeux": "ODIN public à la maille 5 km, licence non nommée : bloqué au niveau de la haie",
    "C5 Diversité des milieux voisins": "occupation du sol non téléchargée, licence OSCOM non lue",
}


def part_recouverte(geoms, ref_geoms, tol):
    """Pour chaque géométrie, part de sa longueur à moins de tol des géométries de référence."""
    if len(ref_geoms) == 0:
        return np.zeros(len(geoms))
    tree = STRtree(ref_geoms)
    a, b = tree.query(geoms, predicate="dwithin", distance=tol)
    cand = pd.Series(b).groupby(a).apply(list).to_dict()
    out = np.zeros(len(geoms))
    for i, g in enumerate(geoms):
        if i in cand and g.length > 0:
            zone = unary_union([ref_geoms[j] for j in cand[i]]).buffer(tol)
            out[i] = g.intersection(zone).length / g.length
    return out


def _proche(geoms, couche, seuil):
    if couche is None:
        return None
    tree = STRtree(list(couche.geometry))
    a, _ = tree.query(list(geoms), predicate="dwithin", distance=seuil)
    r = np.zeros(len(geoms), dtype=int)
    r[np.unique(a)] = 1
    return r


def _croisements(geoms, couche):
    if couche is None:
        return None
    lignes = list(couche.geometry)
    tree = STRtree(lignes)
    a, b = tree.query(list(geoms), predicate="intersects")
    r = np.zeros(len(geoms), dtype=int)
    np.add.at(r, a, 1)
    return r


def volet_preserver(haies, bois, G, conn, haies_anciennes, params, eau=None, journal=print):
    """Une ligne par haie actuelle."""
    comp, bois_comp = composantes(G)
    ponts = set(nx.articulation_points(G))
    n = len(haies)
    dpc = np.zeros(n)
    for i in range(n):
        dpc[i] = conn.perte_retrait(("h", i))
        if n > 2000 and i % 2000 == 0:
            journal(f"    dPC : {i}/{n} haies")
    t = haies[["geometry"]].copy()
    t["longueur_m"] = haies.length.round(1)
    t["c1_dpc"] = dpc.round(4)
    t["c3_liaison_unique"] = [int(("h", i) in ponts) for i in range(n)]
    t["c2_bois_relie_ha"] = [round(bois_comp[comp[("h", i)]], 2) for i in range(n)]
    if haies_anciennes is not None:
        part = part_recouverte(list(haies.geometry), list(haies_anciennes.geometry),
                               params["tolerance_appariement_m"])
        t["c6_anciennete"] = (part >= params["part_retrouvee_min"]).astype(int)
    e = _proche(haies.geometry, eau, params["distance_eau_m"])
    if e is not None:
        t["c8_eau"] = e
    return gpd.GeoDataFrame(t, crs=haies.crs)


def haies_disparues(anciennes, actuelles, params):
    """Haies de l'année ancienne absentes de l'année actuelle.

    Si le champ annee_disp existe : disparue si 0 < annee_disp ≤ annee_actuelle (dates vérifiées
    cohérentes sur H11). Sinon : appariement géométrique (les id H11 ne sont pas stables).
    """
    col = next((c for c in anciennes.columns if c.lower() == "annee_disp"), None)
    if col is not None:
        d = pd.to_numeric(anciennes[col], errors="coerce").fillna(0)
        masque = (d > 0) & (d <= params["annee_actuelle"])
        methode = "champ annee_disp"
    else:
        part = part_recouverte(list(anciennes.geometry), list(actuelles.geometry),
                               params["tolerance_appariement_m"])
        masque = part < params["part_retrouvee_min"]
        methode = "appariement géométrique"
    return anciennes[np.asarray(masque)].reset_index(drop=True), methode


def _groupes(disparues, params):
    """Liaisons = chaînes de haies disparues contiguës (ou une haie seule)."""
    n = len(disparues)
    if not params["regrouper_liaisons"] or n == 0:
        return [[i] for i in range(n)]
    geoms = list(disparues.geometry)
    a, b = STRtree(geoms).query(geoms, predicate="dwithin", distance=params["tolerance_m"])
    H = nx.Graph(); H.add_nodes_from(range(n)); H.add_edges_from((p, q) for p, q in zip(a, b) if p < q)
    out = []
    for c in nx.connected_components(H):
        c = sorted(c)
        out += [c] if len(c) <= params["taille_max_groupe"] else [[i] for i in c]
    return out


def volet_restaurer(disparues, haies, bois, G, conn, params, routes=None, eau=None, journal=print):
    """Une ligne par liaison disparue (une haie ou une chaîne contiguë)."""
    tol = params["tolerance_m"]
    larg = params["largeur_haie_habitat_m"]
    comp, bois_comp = composantes(G)
    actuels = [("h", i) for i in range(len(haies))] + [("b", j) for j in range(len(bois))]
    geoms_act = list(haies.geometry) + list(bois.geometry)
    tree = STRtree(geoms_act) if geoms_act else None
    geoms_d = list(disparues.geometry)
    groupes = _groupes(disparues, params)
    lignes = []
    for gi, membres in enumerate(groupes):
        nouveaux, aretes = {}, []
        for m in membres:
            g = geoms_d[m]
            nouveaux[("n", m)] = {"type": "haie", "longueur": float(g.length), "aire": g.length * larg / 1e4}
            if tree is not None:
                for j in tree.query(g, predicate="dwithin", distance=tol):
                    aretes.append((("n", m), actuels[j], float(g.distance(geoms_act[j]))))
        for x in membres:
            for y in membres:
                if x < y and geoms_d[x].distance(geoms_d[y]) <= tol:
                    aretes.append((("n", x), ("n", y), float(geoms_d[x].distance(geoms_d[y]))))
        touches = {comp[v] for _, v, _ in aretes if v in comp}
        surfaces = sorted((bois_comp[c] for c in touches), reverse=True)
        gain = conn.gain_ajout(nouveaux, aretes) if len(touches) else 0.0
        L = sum(geoms_d[m].length for m in membres)
        lignes.append({
            "geometry": unary_union([geoms_d[m] for m in membres]),
            "nb_troncons": len(membres),
            "longueur_m": round(L, 1),
            "c1_gain": round(gain, 4),
            "c9_gain_par_m": round(100 * gain / L, 4) if L > 0 else 0.0,
            "n_ensembles_relies": len(touches),
            "c2_bois_relie_ha": round(sum(surfaces[1:]), 2),
        })
        if len(groupes) > 2000 and gi % 2000 == 0:
            journal(f"    gain : {gi}/{len(groupes)} liaisons")
    t = gpd.GeoDataFrame(lignes, geometry="geometry", crs=haies.crs) if lignes else \
        gpd.GeoDataFrame(columns=["geometry"], geometry="geometry", crs=haies.crs)
    if len(t):
        r = _croisements(t.geometry, routes)
        if r is not None:
            t["c7_obstacles"] = r
        e = _proche(t.geometry, eau, params["distance_eau_m"])
        if e is not None:
            t["c8_eau"] = e
    return t


def _poids(criteres, dispo, poids, part_connexion=None):
    """Poids normalisés. poids explicite > part_connexion > poids égaux (critères « par défaut »)."""
    if poids:
        p = {k: float(v) for k, v in poids.items() if k in dispo}
    else:
        actifs = [k for k in dispo if criteres[k][3]]
        if part_connexion is None:
            p = {k: 1.0 for k in actifs}
        else:
            con = [k for k in actifs if criteres[k][2] == "connexion"]
            aut = [k for k in actifs if criteres[k][2] != "connexion"]
            if not aut:
                part_connexion = 1.0
            p = {k: part_connexion / len(con) for k in con} if con else {}
            p.update({k: (1 - part_connexion) / len(aut) for k in aut})
    s = sum(p.values())
    return {k: v / s for k, v in p.items() if v > 0} if s > 0 else {}


def scorer(t, criteres, params, poids):
    """Ajoute score (0-1), rang, robuste (top sous toutes les pondérations de test).

    Seuls les éléments qui portent au moins une connexion (critères de la famille « connexion » > 0)
    sont classés : une haie sans aucun rôle de connexion n'est pas « prioritaire » parce qu'elle est
    ancienne ou loin des routes. Les autres reçoivent score 0 et pas de rang.
    Les critères sont mis en rangs (0-1) parmi les éléments classés, puis pondérés.
    """
    if len(t) == 0:
        return t, {}
    t = t.copy()
    dispo = [k for k in criteres if k in t.columns]
    con = [k for k in dispo if criteres[k][2] == "connexion"]
    eligible = (t[con].abs().sum(axis=1) > 0) if con else pd.Series(True, index=t.index)
    e = t[eligible]
    rangs = {k: (e[k] * criteres[k][1]).rank(pct=True, method="average") for k in dispo}

    def calc(w):
        return sum(w[k] * rangs[k] for k in w) if w else pd.Series(0.0, index=e.index)

    w = _poids(criteres, dispo, poids)
    t["score"] = 0.0
    t["rang"] = pd.array([pd.NA] * len(t), dtype="Int64")
    t["n_ponderations_top"] = 0
    t["robuste"] = 0
    ntop = max(1, int(round(params["part_top"] * len(e)))) if len(e) else 0
    tests = {nom: _poids(criteres, dispo, None, conf.get("connexion"))
             for nom, conf in params["ponderations_test"].items()}
    if len(e):
        s = calc(w)
        t.loc[e.index, "score"] = s.round(4)
        t.loc[e.index, "rang"] = s.rank(ascending=False, method="min").astype(int)
        dans_top = pd.Series(0, index=e.index)
        for wt in tests.values():
            dans_top += calc(wt).rank(ascending=False, method="first").le(ntop).astype(int)
        t.loc[e.index, "n_ponderations_top"] = dans_top
        t.loc[e.index, "robuste"] = (dans_top == len(tests)).astype(int)
    return t, {"poids_utilises": w, "ponderations_test": tests, "classes": int(len(e)), "taille_top": ntop}
