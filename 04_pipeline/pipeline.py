"""Pipeline haies : données brutes → graphe → préserver / restaurer → score → GeoJSON + carte.

Usage (depuis la racine du dépôt) :
  python 04_pipeline/pipeline.py                         # lit 02_donnees/brut/, écrit 04_pipeline/sorties/
  python 04_pipeline/pipeline.py --brut DOSSIER --sortie DOSSIER
  python 04_pipeline/pipeline.py --param tolerance_m=10 --param dmax_m=1000
  python 04_pipeline/pipeline.py --eau cours_eau.gpkg --routes routes.gpkg   # couches BD TOPO optionnelles
  python 04_pipeline/pipeline.py --fictif                # démonstration sur données FICTIVES
  python 04_pipeline/pipeline.py --brut 02_donnees/brut/H11 --socle 02_donnees/preparees   # pilote H11

Puis ouvrir SORTIE/carte/index.html dans un navigateur (double-clic, pas de serveur nécessaire).
"""
import argparse
import sys
import time
from datetime import date
from pathlib import Path

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))

from chargement import charger, charger_contexte, charger_socle  # noqa: E402
from evolution import bilan, grille                         # noqa: E402
from criteres import (CRITERES_PRESERVER, CRITERES_RESTAURER, NON_CALCULES,  # noqa: E402
                      haies_disparues, scorer, volet_preserver, volet_restaurer)
from export import exporter                                 # noqa: E402
from graphe import Connectivite, construire_graphe          # noqa: E402
from parametres import PARAMS, appliquer_surcharges         # noqa: E402


SOURCES_CTX = {"routes": "routes et bâtiments BD TOPO, IGN", "eau": "cours d'eau BD TOPO, IGN",
               "humides": "zones humides, DREAL Normandie", "mos": "occupation du sol MOS 2016, EPF Normandie",
               "ign_haie": "haies BD TOPO récente, IGN"}


def lancer(brut, sortie, params, eau=None, routes=None, fictif=False, journal=print, socle=None,
           titre_donnees=None):
    t0 = time.time()
    journal(f"1/6 Chargement et contrôle : {brut}")
    couches, controle = charger(brut, params, journal)
    for a in controle["alertes"]:
        journal(f"  ALERTE : {a}")
    a_act, a_anc = params["annee_actuelle"], params["annee_ancienne"]
    if a_act not in couches:
        raise SystemExit(f"Année actuelle {a_act} introuvable dans {brut} : rien à calculer.")
    haies, bois = couches[a_act]["haies"], couches[a_act]["bois"]
    anciennes = couches[a_anc]["haies"] if a_anc in couches else None
    epsg = params["epsg_calcul"]
    ctx, rapport_ctx = charger_socle(socle, params, journal)
    if eau:
        ctx["eau"] = charger_contexte(eau, epsg)
    if routes:
        ctx["routes"] = charger_contexte(routes, epsg)

    journal(f"2/6 Graphe {a_act} : {len(haies)} haies, {len(bois)} zones boisées, tolérance {params['tolerance_m']} m")
    G = construire_graphe(haies, bois, params)
    conn = Connectivite(G, params)
    journal(f"  {G.number_of_nodes()} nœuds, {G.number_of_edges()} liens, {len(conn.hab)} habitats")

    journal("3/6 Préserver : perte de connectivité si chaque haie disparaît")
    pres = volet_preserver(haies, bois, G, conn, anciennes, params, ctx, journal)
    pres, info_p = scorer(pres, CRITERES_PRESERVER, params, params["poids_preserver"])

    journal(f"4/6 Restaurer : liaisons de {a_anc} disparues en {a_act}")
    if anciennes is not None:
        disp, methode, detail = haies_disparues(anciennes, haies, params)
        journal(f"  {len(disp)} haies disparues ({methode} : {detail})")
        rest = volet_restaurer(disp, haies, bois, G, conn, params, ctx, journal)
        rest, info_r = scorer(rest, CRITERES_RESTAURER, params, params["poids_restaurer"])
    else:
        disp, methode, detail, info_r = None, "année ancienne absente", {}, {}
        import geopandas as gpd
        rest = gpd.GeoDataFrame(columns=["geometry"], geometry="geometry", crs=epsg)

    journal("5/6 Évolution par année et par maille")
    evo = bilan(couches, disp, params)
    grille_evo = grille({a: c["haies"] for a, c in couches.items() if a in (a_anc, a_act)}, params)

    def libelles(crit, t):
        return {k: v[0].replace("X m", f"{params['tampon_voisinage_m']:g} m")
                       .replace("Y m", f"{params['distance_eau_m']:g} m")
                for k, v in crit.items() if k in t.columns}

    resume = {
        "titre": "Haies : préserver et restaurer les connexions",
        "donnees_fictives": bool(fictif),
        "donnees": titre_donnees or ("FICTIVES" if fictif else str(brut)),
        "sources": "FICTIVES" if fictif else "; ".join(
            ["Haies et zones boisées H11, DREAL Normandie"]
            + [SOURCES_CTX[k] for k in SOURCES_CTX if k in ctx]) + " (Licence Ouverte 2.0)",
        "date_calcul": date.today().isoformat(),
        "annees": sorted(couches),
        "annee_actuelle": a_act, "annee_ancienne": a_anc,
        "parametres": {k: v for k, v in params.items()},
        "controle": controle,
        "contexte": rapport_ctx,
        "evolution": evo,
        "graphe": {"noeuds": G.number_of_nodes(), "liens": G.number_of_edges(), "habitats": len(conn.hab),
                   "haies_liaison_unique": int(pres["c3_liaison_unique"].sum())},
        "preserver": {"haies": len(pres), "haies_dpc_positif": int((pres["c1_dpc"] > 0).sum()),
                      "robustes": int(pres["robuste"].sum()), **info_p,
                      "libelles": libelles(CRITERES_PRESERVER, pres)},
        "restaurer": {"haies_disparues": 0 if disp is None else len(disp), "methode": methode,
                      "detail_methode": detail, "liaisons": len(rest),
                      "liaisons_gain_positif": int((rest["c1_gain"] > 0).sum()) if "c1_gain" in rest else 0,
                      "robustes": int(rest["robuste"].sum()) if "robuste" in rest else 0, **info_r,
                      "libelles": libelles(CRITERES_RESTAURER, rest)},
        "criteres_non_calcules": NON_CALCULES,
        "reserves": [
            "Connectivité POTENTIELLE : une liaison sur la carte ne prouve pas qu'une espèce l'utilise.",
            f"Réseau de {a_act}, pas d'aujourd'hui : vérifier sur le terrain ou la BD TOPO récente avant d'agir.",
            "Toutes les haies sont traitées comme équivalentes (hauteur, largeur, arbres : pas de donnée ouverte).",
            "Une liaison disparue n'est pas forcément replantable (bâti, route, usage actuel).",
            "Les mètres replantés ne sont pas des euros.",
        ],
    }
    journal("6/6 Export")
    poids = exporter(sortie, couches, disp, pres, rest, resume, params, grille_evo)
    total = sum(poids.values())
    journal(f"  {len(poids)} fichiers, {total / 1024:.0f} Ko au total (carte : {poids['carte/donnees.js'] / 1024:.0f} Ko de données)")
    journal(f"Terminé en {time.time() - t0:.1f} s. Carte : {Path(sortie) / 'carte' / 'index.html'}")
    return resume, pres, rest


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    racine = ICI.parent
    ap.add_argument("--brut", default=str(racine / "02_donnees" / "brut"))
    ap.add_argument("--sortie", default=None)
    ap.add_argument("--param", action="append", default=[], metavar="CLE=VALEUR")
    ap.add_argument("--eau", help="couche des cours d'eau (BD TOPO), optionnelle")
    ap.add_argument("--routes", help="couche des routes (BD TOPO), optionnelle")
    ap.add_argument("--socle", help="dossier des GeoPackages du socle (02_donnees/preparees) : routes, bâti, "
                    "eau, zones humides, MOS, BD TOPO haie")
    ap.add_argument("--titre", help="nom des données affiché sur la carte")
    ap.add_argument("--fictif", action="store_true", help="génère et utilise un jeu FICTIF de démonstration")
    a = ap.parse_args(argv)
    params = appliquer_surcharges(PARAMS, a.param)
    brut, eau, routes = a.brut, a.eau, a.routes
    if a.fictif:
        from fictif import generer
        brut = ICI / "demo_fictive" / "brut_FICTIF"
        eau, routes = generer(brut)
        sortie = a.sortie or str(ICI / "demo_fictive")
    else:
        sortie = a.sortie or str(ICI / "sorties")
    lancer(brut, sortie, params, eau, routes, fictif=a.fictif, socle=a.socle,
           titre_donnees=a.titre)


if __name__ == "__main__":
    main()
