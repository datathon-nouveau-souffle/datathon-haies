"""Étape 3 : volets « préserver » et « restaurer », puis score multicritère paramétrable.

Numéros = critères du Google Doc (00_PROJET_HAIES_reference.md §2). Seuls les critères calculables
avec les données disponibles sont produits ; les autres sont listés comme « non calculés ».
Par défaut, C2 (habitats reliés), C5 (milieux voisins) et C8 (eau) sont AFFICHÉS mais pas dans le score :
C2 est déjà le poids des nœuds de C1 (double compte), C8 est un service, pas un effet biodiversité
(fichier critères, étape 2) ; C5 a une preuve faible. Le paramètre poids_* permet de les y mettre si l'équipe le décide.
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
    "c1_dpc": ("C1+C3 Connexions entre bois perdues si la haie disparaît (%)", 1, "connexion", True),
    "c3_liaison_unique": ("C3 Liaison unique : sa disparition coupe le réseau (0/1)", 1, "info", False),
    "c2_bois_relie_ha": ("C2 Surface boisée de l'ensemble connecté (ha)", 1, "autre", False),
    "c5_milieux_voisins": ("C5 Types d'occupation du sol à moins de X m (MOS 2016)", 1, "autre", False),
    "c6_anciennete": ("C6 Haie déjà présente en 1947 (0/1)", 1, "autre", True),
    "c8_eau": ("C8 À moins de Y m d'un cours d'eau (0/1)", 1, "autre", False),
    "c8_zone_humide": ("C8 À moins de Y m d'une zone humide inventoriée (0/1)", 1, "autre", False),
    "presente_ign": ("Encore dans la BD TOPO haie récente (0/1)", 1, "info", False),
}
CRITERES_RESTAURER = {
    "c1_gain": ("C1 Connexions entre bois regagnées si on replante (%)", 1, "connexion", True),
    "c9_gain_par_m": ("C9 Gain par mètre replanté (% pour 100 m)", 1, "connexion", True),
    "n_ensembles_relies": ("C3 Nombre d'ensembles de haies reliés", 1, "info", False),
    "c2_bois_relie_ha": ("C2 Surface boisée rendue accessible (ha)", 1, "autre", False),
    "c7_obstacles": ("C7 Obstacles sur le tracé : routes + bâtiments (nombre)", -1, "autre", True),
    "c7_routes": ("C7 Routes revêtues traversées (nombre)", -1, "info", False),
    "c7_bati": ("C7 Bâtiments sur le tracé (nombre)", -1, "info", False),
    "c8_eau": ("C8 À moins de Y m d'un cours d'eau (0/1)", 1, "autre", False),
    "c8_zone_humide": ("C8 À moins de Y m d'une zone humide inventoriée (0/1)", 1, "autre", False),
    "deja_haie_ign": ("Une haie existe déjà ici dans la BD TOPO récente (0/1)", -1, "info", False),
}
NON_CALCULES = {
    "C4 Espèces à enjeux": "ODIN public à la maille 5 km, aucun export : bloqué au niveau de la haie",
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
    if couche is None or len(couche) == 0:
        return None
    tree = STRtree(list(couche.geometry))
    a, _ = tree.query(list(geoms), predicate="dwithin", distance=seuil)
    r = np.zeros(len(geoms), dtype=int)
    r[np.unique(a)] = 1
    return r


def _compter(geoms, couche, tampon=0.0):
    """Nombre d'objets de la couche qui touchent chaque géométrie (avec un tampon éventuel)."""
    if couche is None or len(couche) == 0:
        return None
    tree = STRtree(list(couche.geometry))
    if tampon > 0:
        a, _ = tree.query(list(geoms), predicate="dwithin", distance=tampon)
    else:
        a, _ = tree.query(list(geoms), predicate="intersects")
    r = np.zeros(len(geoms), dtype=int)
    np.add.at(r, a, 1)
    return r


def _classes_voisines(geoms, mos, champ, tampon):
    if mos is None or len(mos) == 0 or champ not in mos.columns:
        return None
    tree = STRtree(list(mos.geometry))
    a, b = tree.query(list(geoms), predicate="dwithin", distance=tampon)
    val = mos[champ].astype(str).str.strip().str.capitalize().values
    s = pd.DataFrame({"i": a, "v": val[b]}).groupby("i")["v"].nunique()
    r = np.zeros(len(geoms), dtype=int)
    r[s.index.values] = s.values
    return r


def _occupation_majoritaire(geoms, mos, champ):
    """Classe MOS qui porte la plus grande part du tracé (texte), None si pas de MOS."""
    if mos is None or len(mos) == 0 or champ not in mos.columns:
        return None
    tree = STRtree(list(mos.geometry))
    a, b = tree.query(list(geoms), predicate="intersects")
    cand = pd.Series(b).groupby(a).apply(list).to_dict()
    out = []
    for i, g in enumerate(geoms):
        best, lmax = "hors MOS", 0.0
        for j in cand.get(i, []):
            L = g.intersection(mos.geometry.iloc[j]).length
            if L > lmax:
                best, lmax = str(mos[champ].iloc[j]).strip().capitalize(), L
        out.append(best)
    return out


def volet_preserver(haies, bois, G, conn, haies_anciennes, params, ctx=None, journal=print):
    """Une ligne par haie actuelle. ctx = couches de contexte optionnelles (voir chargement.charger_socle)."""
    ctx = ctx or {}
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
    t["c1_dpc"] = dpc.round(5)
    t["c3_liaison_unique"] = [int(("h", i) in ponts) for i in range(n)]
    t["c2_bois_relie_ha"] = [round(bois_comp[comp[("h", i)]], 2) for i in range(n)]
    v = _classes_voisines(haies.geometry, ctx.get("mos"), params["mos_champ"], params["tampon_voisinage_m"])
    if v is not None:
        t["c5_milieux_voisins"] = v
    if haies_anciennes is not None:
        part = part_recouverte(list(haies.geometry), list(haies_anciennes.geometry),
                               params["tolerance_appariement_m"])
        t["c6_anciennete"] = (part >= params["part_retrouvee_min"]).astype(int)
    for col, cle in (("c8_eau", "eau"), ("c8_zone_humide", "humides")):
        e = _proche(haies.geometry, ctx.get(cle), params["distance_eau_m"])
        if e is not None:
            t[col] = e
    if ctx.get("ign_haie") is not None:
        part = part_recouverte(list(haies.geometry), list(ctx["ign_haie"].geometry), params["tolerance_ign_m"])
        t["presente_ign"] = (part >= params["part_retrouvee_min"]).astype(int)
    return gpd.GeoDataFrame(t, crs=haies.crs)


def haies_disparues(anciennes, actuelles, params):
    """Haies de l'année ancienne absentes de l'année actuelle. Renvoie (gdf, méthode, détail).

    Champ annee_disp présent : disparue si sa valeur est une date valide (dates_disp_valides, dates
    vérifiées cohérentes sur H11) ; pour les autres valeurs (vide, « 2000 »), appariement géométrique.
    Champ absent : appariement géométrique seul (les id H11 ne sont pas stables entre années).
    """
    col = next((c for c in anciennes.columns if c.lower() == "annee_disp"), None)
    part = None

    def geo(masque_cand):
        nonlocal part
        if part is None:
            part = part_recouverte(list(anciennes.geometry), list(actuelles.geometry),
                                   params["tolerance_appariement_m"])
        return masque_cand & (part < params["part_retrouvee_min"])

    if col is not None:
        d = pd.to_numeric(anciennes[col], errors="coerce")
        valides = d.isin(params["dates_disp_valides"]).values
        douteux = ~(valides | (d == 0).values)          # vide, 2000 ou autre valeur inattendue
        par_geo = geo(douteux) if douteux.any() else np.zeros(len(anciennes), bool)
        masque = valides | par_geo
        methode = "champ annee_disp (+ géométrie pour les valeurs douteuses)"
        detail = {"par_date": int(valides.sum()), "valeurs_douteuses": int(douteux.sum()),
                  "douteuses_retenues_par_geometrie": int(par_geo.sum())}
    else:
        masque = geo(np.ones(len(anciennes), bool))
        methode = "appariement géométrique"
        detail = {"par_geometrie": int(masque.sum())}
    return anciennes[np.asarray(masque)].reset_index(drop=True), methode, detail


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


def volet_restaurer(disparues, haies, bois, G, conn, params, ctx=None, journal=print):
    """Une ligne par liaison disparue (une haie ou une chaîne contiguë)."""
    ctx = ctx or {}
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
            "c1_gain": round(gain, 5),
            "c9_gain_par_m": round(100 * gain / L, 5) if L > 0 else 0.0,
            "n_ensembles_relies": len(touches),
            "c2_bois_relie_ha": round(sum(surfaces[1:]), 2),
        })
        if len(groupes) > 2000 and gi % 2000 == 0:
            journal(f"    gain : {gi}/{len(groupes)} liaisons")
    t = gpd.GeoDataFrame(lignes, geometry="geometry", crs=haies.crs) if lignes else \
        gpd.GeoDataFrame(columns=["geometry"], geometry="geometry", crs=haies.crs)
    if len(t):
        r = _compter(t.geometry, ctx.get("routes"))
        bt = _compter(t.geometry, ctx.get("bati"), params["tampon_bati_m"])
        if r is not None:
            t["c7_routes"] = r
        if bt is not None:
            t["c7_bati"] = bt
        if r is not None or bt is not None:
            t["c7_obstacles"] = (r if r is not None else 0) + (bt if bt is not None else 0)
        for col, cle in (("c8_eau", "eau"), ("c8_zone_humide", "humides")):
            e = _proche(t.geometry, ctx.get(cle), params["distance_eau_m"])
            if e is not None:
                t[col] = e
        occ = _occupation_majoritaire(list(t.geometry), ctx.get("mos"), params["mos_champ"])
        if occ is not None:
            t["occupation_2016"] = occ
        if ctx.get("ign_haie") is not None:
            part = part_recouverte(list(t.geometry), list(ctx["ign_haie"].geometry), params["tolerance_ign_m"])
            t["deja_haie_ign"] = (part >= params["part_retrouvee_min"]).astype(int)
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
