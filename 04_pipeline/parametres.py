"""Paramètres du pipeline haies : TOUS modifiables, AUCUN n'est une décision de l'équipe.

Chaque valeur porte un tag :
  [Fait]        lu dans une source ou mesuré sur les fichiers H11 (voir 03_methode_et_veille/)
  [Hypothèse]   valeur de départ proposée, à valider par l'équipe
  [Non vérifié] repris d'un document mais pas contrôlé

Pour changer un paramètre sans toucher au code :
  python pipeline.py ... --param tolerance_m=10 --param dmax_m=1000
"""

PARAMS = {
    # --- Données ------------------------------------------------------------
    # Années à charger (H11 : 1947 / 2010 / 2016) [Fait]
    "annees": [1947, 2010, 2016],
    # Année de référence = réseau « actuel » sur lequel on calcule préserver / restaurer [Hypothèse]
    "annee_actuelle": 2016,
    # Année de référence ancienne pour les liaisons disparues [Hypothèse]
    "annee_ancienne": 1947,
    # Valeurs du champ Nature comptées comme haies. Métadonnée H11 : CR = croissillon, ZB = haie devenue
    # friche → « ne pas compter CR et ZB comme des haies » [Fait, H11_controle_resultats.md].
    # Décision ouverte : garder CR comme simple connecteur haie-bois ? (ajouter "CR" ici pour tester)
    "natures_haie": ["haie"],
    # Projection de calcul : Lambert-93 [Fait : les fichiers H11 sont en Lambert-93]
    "epsg_calcul": 2154,

    # --- Graphe -------------------------------------------------------------
    # Deux éléments (haie ou bois) sont reliés s'ils sont à moins de tolerance_m.
    # Mesure H11 2016 : 81 % des extrémités touchent une autre ligne à 0,5 m comme à 5 m,
    # 84 % à 20 m, 91 % à 50 m [Fait]. Choix de 5 m = [Hypothèse] (plage à tester : 2-20 m).
    "tolerance_m": 5.0,
    # Largeur d'habitat prêtée à une haie (m) pour la compter comme habitat dans l'indice PC.
    # 0 = seules les zones boisées sont des habitats (définition C2 du fichier critères) [Hypothèse].
    "largeur_haie_habitat_m": 0.0,

    # --- Indice de connectivité PC (Saura & Pascual-Hortal) ------------------
    # Distance de dispersion : 500 m (muscardin, Bright 1999, rapport préliminaire) [Non vérifié].
    # Plage à tester 250-1000 m ; le test synthétique montre une instabilité vers 500 m.
    "dmax_m": 500.0,
    # Probabilité de passage à dmax : 0,05 par convention [Non vérifié]
    "k_proba": 0.05,
    # Pourcentages exprimés par rapport à la connectivité ENTRE zones boisées ("inter") ou au PC
    # total ("total", dPC classique). Même classement ; "inter" est plus lisible [Hypothèse].
    "dpc_reference": "inter",
    # Au-delà de cutoff_facteur × dmax, la probabilité est négligée (calcul plus rapide).
    # 3 × dmax ⇒ probabilité 0,05³ ≈ 0,0001 [Fait, calcul]
    "cutoff_facteur": 3.0,

    # --- Volet restaurer ----------------------------------------------------
    # Une haie de 1947 est « disparue » si son champ annee_disp > 0 (contrôle H11 : dates cohérentes) [Fait] ;
    # sinon (champ absent), si moins de part_retrouvee_min de sa longueur est à moins de
    # tolerance_appariement_m d'une haie actuelle [Hypothèse].
    "tolerance_appariement_m": 5.0,
    # Valeurs de annee_disp acceptées comme dates de disparition. Les autres (vide, « 2000 » porté par
    # un objet encore présent en 2010) sont traitées par appariement géométrique [Fait : contrôle du 08/11 ;
    # CHAMPS_UTILISATION.md signale l'anomalie « 2000 » comme à trancher en équipe].
    "dates_disp_valides": [2010, 2012, 2016],
    "part_retrouvee_min": 0.5,
    # Évaluer aussi les chaînes de haies disparues contiguës (une liaison = plusieurs tronçons) [Hypothèse]
    "regrouper_liaisons": True,
    "taille_max_groupe": 30,

    # --- Couches de contexte optionnelles (BD TOPO, non téléchargées) -------
    # Seuil « proche de l'eau / d'une zone humide » (critère 8, indicateur séparé) [Hypothèse]
    "distance_eau_m": 20.0,
    # Routes comptées comme obstacle : natures BD TOPO revêtues, au sol (position 0) ; ponts et tunnels
    # exclus, chemins et routes empierrées exclus (une haie les longe souvent) [Hypothèse]
    "routes_natures_obstacle": ["Route à 1 chaussée", "Route à 2 chaussées", "Type autoroutier",
                                "Bretelle", "Rond-point"],
    # Un bâtiment à moins de tampon_bati_m du tracé d'une liaison disparue = obstacle [Hypothèse]
    "tampon_bati_m": 3.0,
    # C5 : nombre de classes d'occupation du sol (MOS niveau 3) à moins de tampon_voisinage_m [Hypothèse]
    "tampon_voisinage_m": 25.0,
    "mos_champ": "libocc_n3",
    # Présence dans la BD TOPO haie récente (base modifiée 2023-2024) : part de longueur à moins de
    # tolerance_ign_m d'une haie IGN [Hypothèse ; date de base ≠ date d'observation]
    "tolerance_ign_m": 10.0,
    # Maille de l'évolution 1947 → 2016 (m)
    "maille_evolution_m": 1000,

    # --- Score multicritère -------------------------------------------------
    # Aucun poids figé par l'équipe : par défaut, poids égaux entre les critères calculés.
    # Clés possibles : voir criteres.CRITERES_PRESERVER / CRITERES_RESTAURER.
    "poids_preserver": None,   # ex. {"c1_dpc": 0.6, "c2_bois_relie_ha": 0.2, "c5_anciennete": 0.2}
    "poids_restaurer": None,   # ex. {"c9_gain_par_m": 0.7, "c1_gain": 0.3}
    # Test de sensibilité : une haie est « robuste » si elle reste dans le top sous toutes ces pondérations
    "part_top": 0.10,
    "ponderations_test": {
        # part du poids donnée aux critères de connexion (c1, c9) ; le reste à parts égales entre les autres
        "connexion_dominante": {"connexion": 0.7},
        "equilibre": {"connexion": 0.4},
        "egal": {},
    },

    # --- Export -------------------------------------------------------------
    "simplification_m": 1.0,     # simplification des lignes avant export (m) [Hypothèse]
    "decimales_geojson": 5,      # 5 décimales en degrés ≈ 1 m [Fait, calcul]
}


def appliquer_surcharges(params, surcharges):
    """surcharges = liste de 'cle=valeur' (valeur lue en JSON si possible)."""
    import json
    p = dict(params)
    for s in surcharges or []:
        cle, _, val = s.partition("=")
        if cle not in p:
            raise SystemExit(f"Paramètre inconnu : {cle}. Paramètres possibles : {', '.join(p)}")
        try:
            p[cle] = json.loads(val)
        except json.JSONDecodeError:
            p[cle] = val
    return p
