"""Tests du pipeline (aucune donnée réelle : petits réseaux dessinés à la main + jeu FICTIF).

Lancer depuis la racine du dépôt :  python -m pytest 04_pipeline/tests -q
"""
import json
import math
import random
import sys
from pathlib import Path

import geopandas as gpd
import pytest
from shapely.geometry import LineString, box

ICI = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ICI))

from criteres import haies_disparues, volet_restaurer  # noqa: E402
from graphe import Connectivite, construire_graphe, pc_complet  # noqa: E402
from parametres import PARAMS  # noqa: E402

L93 = 2154
P = dict(PARAMS, dmax_m=500.0, tolerance_m=5.0, dpc_reference="total")


def reseau_trois_cas():
    """Deux bois A et B reliés par :
    - une chaîne unique de 2 haies (h0-h1) au nord : liaison sans alternative ;
    - deux chemins parallèles au sud (h2-h3 et h4-h5) : chaque haie a une alternative ;
    - une haie isolée h6 loin de tout.
    """
    bois = gpd.GeoDataFrame(geometry=[box(0, 0, 100, 300), box(400, 0, 500, 300)], crs=L93)
    haies = gpd.GeoDataFrame(geometry=[
        LineString([(100, 280), (250, 280)]), LineString([(250, 280), (400, 280)]),   # nord, chaîne unique
        LineString([(100, 40), (250, 40)]), LineString([(250, 40), (400, 40)]),       # sud, chemin 1
        LineString([(100, 20), (250, 20)]), LineString([(250, 20), (400, 20)]),       # sud, chemin 2
        LineString([(2000, 2000), (2100, 2000)]),                                     # isolée
    ], crs=L93)
    return haies, bois


def test_trois_cas_attendus():
    """Protocole du projet (référence §4) : liaison unique > tronçon avec alternative > haie isolée = 0."""
    haies, bois = reseau_trois_cas()
    # on coupe le nord pour que la chaîne nord soit la seule liaison : on teste d'abord sans le sud
    seul_nord = haies.iloc[[0, 1, 6]].reset_index(drop=True)
    G = construire_graphe(seul_nord, bois, P)
    c = Connectivite(G, P)
    assert c.perte_retrait(("h", 0)) > 0
    assert c.perte_retrait(("h", 2)) == 0          # isolée
    # réseau complet : les haies du sud ont un chemin alternatif, leur perte est plus faible
    G = construire_graphe(haies, bois, P)
    c = Connectivite(G, P)
    nord, sud, isolee = c.perte_retrait(("h", 0)), c.perte_retrait(("h", 2)), c.perte_retrait(("h", 6))
    assert isolee == 0
    assert sud < nord or math.isclose(sud, 0, abs_tol=1e-9)


def _brut_retrait(G, k, p):
    H = G.copy(); H.remove_node(k)
    base = pc_complet(G, p)
    return 100 * (base - pc_complet(H, p)) / base


def test_dpc_local_egal_recalcul_complet(tmp_path):
    """Le calcul local exact doit donner le même dPC qu'un recalcul complet (jeu FICTIF)."""
    from fictif import generer
    from chargement import charger
    generer(tmp_path / "brut")
    couches, _ = charger(tmp_path / "brut", P, journal=lambda *_: None)
    h, b = couches[2016]["haies"], couches[2016]["bois"]
    G = construire_graphe(h, b, P)
    c = Connectivite(G, P)
    rnd = random.Random(0)
    noeuds = rnd.sample(list(G.nodes), 40) + [("b", 0)]
    for k in noeuds:
        assert c.perte_retrait(k) == pytest.approx(_brut_retrait(G, k, P), abs=1e-9), k


def test_gain_local_egal_recalcul_complet():
    haies, bois = reseau_trois_cas()
    sans_nord = haies.iloc[[2, 3, 4, 5, 6]].reset_index(drop=True)
    G = construire_graphe(sans_nord, bois, P)
    c = Connectivite(G, P)
    base = c.num
    # on rajoute la haie nord 0 (touche le bois A et la haie nord 1 absente : ne relie rien de neuf)
    nouveaux = {("n", 0): {"type": "haie", "longueur": 150.0, "aire": 0.0},
                ("n", 1): {"type": "haie", "longueur": 150.0, "aire": 0.0}}
    aretes = [(("n", 0), ("b", 0), 0.0), (("n", 0), ("n", 1), 0.0), (("n", 1), ("b", 1), 0.0)]
    g = c.gain_ajout(nouveaux, aretes)
    H = G.copy()
    for n, a in nouveaux.items():
        H.add_node(n, **a)
    for u, v, e in aretes:
        H.add_edge(u, v, poids=H.nodes[u]["longueur"] / 2 + H.nodes[v]["longueur"] / 2 + e, ecart=e)
    attendu = 100 * (pc_complet(H, P) - base) / base
    assert g == pytest.approx(attendu, abs=1e-9)
    assert G.number_of_nodes() == 7               # graphe remis dans son état d'origine


def test_restaurer_liaison_qui_reconnecte_en_tete():
    """Une haie disparue qui relie deux bois séparés doit avoir le plus fort gain."""
    bois = gpd.GeoDataFrame(geometry=[box(0, 0, 100, 100), box(300, 0, 400, 100), box(0, 400, 100, 500)], crs=L93)
    actuelles = gpd.GeoDataFrame(geometry=[LineString([(100, 50), (180, 50)])], crs=L93)
    anciennes = gpd.GeoDataFrame({"annee_disp": [2010, 2016, 0]}, geometry=[
        LineString([(180, 50), (300, 50)]),        # comble le trou entre les bois 1 et 2
        LineString([(50, 600), (50, 900)]),        # au nord du bois 3, ne relie rien
        LineString([(100, 50), (180, 50)]),        # toujours là
    ], crs=L93)
    p = dict(P, regrouper_liaisons=False)
    disp, methode, _ = haies_disparues(anciennes, actuelles, p)
    assert methode.startswith("champ annee_disp") and len(disp) == 2
    G = construire_graphe(actuelles, bois, p)
    c = Connectivite(G, p)
    r = volet_restaurer(disp, actuelles, bois, G, c, p)
    assert r.loc[0, "c1_gain"] > 0 and r.loc[1, "c1_gain"] == 0
    assert r.loc[0, "n_ensembles_relies"] == 2


def test_date_douteuse_traitee_par_geometrie():
    """« 2000 » ou vide (anomalies H11) : on ne croit pas la date, on regarde la géométrie."""
    actuelles = gpd.GeoDataFrame(geometry=[LineString([(0, 0), (100, 0)])], crs=L93)
    anciennes = gpd.GeoDataFrame({"annee_disp": [2000, None, 2010]}, geometry=[
        LineString([(0, 1), (100, 1)]),          # date douteuse mais toujours là → pas disparue
        LineString([(0, 80), (100, 80)]),        # vide et absente → disparue
        LineString([(0, 40), (100, 40)]),        # date valide → disparue
    ], crs=L93)
    disp, _, detail = haies_disparues(anciennes, actuelles, P)
    assert len(disp) == 2 and detail["valeurs_douteuses"] == 2 and detail["douteuses_retenues_par_geometrie"] == 1


def test_disparues_par_geometrie_sans_champ():
    actuelles = gpd.GeoDataFrame(geometry=[LineString([(0, 0), (100, 0)])], crs=L93)
    anciennes = gpd.GeoDataFrame(geometry=[LineString([(0, 1), (100, 1)]), LineString([(0, 50), (100, 50)])], crs=L93)
    disp, methode, _ = haies_disparues(anciennes, actuelles, P)
    assert methode == "appariement géométrique" and len(disp) == 1
    assert disp.geometry.iloc[0].coords[0][1] == 50


def test_reference_inter_meme_classement():
    haies, bois = reseau_trois_cas()
    G = construire_graphe(haies, bois, P)
    tot = Connectivite(G, P)
    inter = Connectivite(G, dict(P, dpc_reference="inter"))
    for k in [("h", 0), ("h", 2)]:
        assert inter.perte_retrait(k) == pytest.approx(tot.perte_retrait(k) * tot.num / tot.inter)


def test_pipeline_complet_fictif(tmp_path):
    from fictif import generer
    from pipeline import lancer
    eau, routes = generer(tmp_path / "brut")
    resume, pres, rest = lancer(tmp_path / "brut", tmp_path / "sortie", dict(PARAMS), eau, routes,
                                fictif=True, journal=lambda *_: None)
    assert resume["donnees_fictives"] is True
    assert resume["annees"] == [1947, 2010, 2016]
    for f in ["haies_1947.geojson", "haies_2010.geojson", "preserver_haies_2016.geojson",
              "restaurer_liaisons.geojson", "resume.json", "carte/index.html", "carte/donnees.js"]:
        assert (tmp_path / "sortie" / f).exists(), f
    gj = json.loads((tmp_path / "sortie" / "preserver_haies_2016.geojson").read_text())
    lon, lat = gj["features"][0]["geometry"]["coordinates"][0]
    assert -1.5 < lon < 1.5 and 48 < lat < 50          # bien en WGS84, en Normandie
    assert (pres["c1_dpc"] > 0).any() and (rest["c1_gain"] > 0).any()
    assert set(pres.loc[pres["c1_dpc"] == 0, "score"]) == {0.0}
