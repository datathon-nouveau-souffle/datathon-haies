# 04_pipeline — du shapefile à la carte

Pipeline données → graphe → préserver / restaurer → carte, pour le pilote H11 (sud Pays d'Auge).
État au 08/11/2026 (après-midi) : **exécuté sur les vrais fichiers H11** du socle de Rayan, avec routes, bâti, cours d'eau, zones humides, MOS 2016 et BD TOPO haie récente. Résultats et limites : [`resultats_H11/RESULTATS.md`](resultats_H11/RESULTATS.md). Base de travail à reprendre par Rayan (responsable du réseau), pas un résultat validé.

## En une minute

```bash
pip install -r 04_pipeline/requirements.txt
python 04_pipeline/pipeline.py --fictif          # démonstration sur données FICTIVES
# vraies données : récupérer le socle (GUIDE_SOCLE.md), préparer les GeoPackages, puis
python 03_scripts/preparer_socle.py && python 03_scripts/harmoniser.py
python 04_pipeline/pipeline.py --brut 02_donnees/brut/H11 --socle 02_donnees/preparees --sortie 04_pipeline/sorties/H11_base
python 04_pipeline/page_unique.py 04_pipeline/sorties/H11_base/carte carte.html   # carte en un seul fichier
python -m pytest 04_pipeline/tests -q            # 8 tests
```

Puis ouvrir `04_pipeline/sorties/carte/index.html` (ou `demo_fictive/carte/index.html`) par double-clic. Pas de serveur nécessaire, mais Internet pour Leaflet et le fond IGN.

## Où poser les vrais fichiers

N'importe quelle arborescence sous `02_donnees/brut/`, tant que **l'année figure dans le chemin** : par exemple `02_donnees/brut/H11/haies_1947/xxx.shp` et `02_donnees/brut/H11/zones_boisees_1947/yyy.shp`. Le pipeline reconnaît seul les lignes (haies) et les surfaces (zones boisées). `brut/` est exclu de Git (`.gitignore`) : les données ne partent pas sur GitHub par accident.

## Les 5 étapes

| Étape | Fichier | Ce qu'elle fait |
|---|---|---|
| 1. Charger et contrôler | `chargement.py` | Lit les couches par année, passe en Lambert-93, compte objets, géométries vides/invalides, doublons, valeurs de `Nature`. Garde `Nature = haie` (CR et ZB ne sont pas des haies, métadonnée H11). |
| 2. Graphe | `graphe.py` | Un nœud = une haie ou une zone boisée ; lien si écart ≤ `tolerance_m`. Indice PC (Saura & Pascual-Hortal) avec les zones boisées comme habitats. |
| 3a. Préserver | `criteres.py` | Pour chaque haie 2016 : connexions perdues si elle disparaît (dPC, %), liaison unique ou non, surface boisée reliée, présence en 1947. |
| 3b. Restaurer | `criteres.py` | Haies 1947 disparues en 2016 (champ `annee_disp`, sinon appariement géométrique) regroupées en liaisons contiguës ; gain de connectivité si on les replante, gain par mètre, routes traversées. |
| 3c. Score | `criteres.py` | Rangs 0-1 pondérés. **Aucun poids figé** : poids égaux par défaut, modifiables. Test de 3 pondérations ; « robuste » = dans le top 10 % sous les 3. |
| 4. Export | `export.py` | GeoJSON WGS84 (5 décimales ≈ 1 m), CSV, `resume.json` (paramètres, contrôles, poids des fichiers), carte. |
| 4 bis. Évolution | `evolution.py` | km par année et par nature, km disparus / apparus, variation par maille de 1 km. |
| 5. Carte | `carte/index.html` | Leaflet, curseur 1947 / 2010 / 2016, modes Historique / Préserver / Restaurer, fiche au clic, bandeau rouge si données fictives. |

Numéros des critères = ceux du Google Doc (`00_PROJET_HAIES_reference.md` §2). Non calculés : C4 espèces (ODIN bloqué au niveau de la haie) et C5 milieux voisins (occupation du sol non téléchargée). Avec `--socle` : C7 obstacles (routes revêtues au sol + bâtiments), C8 eau et zones humides, C5 milieux voisins (MOS 2016), présence dans la BD TOPO haie récente.

## Paramètres (tous dans `parametres.py`, chacun tagué Fait / Hypothèse / Non vérifié)

À changer sans toucher au code : `--param tolerance_m=10 --param dmax_m=1000`.
Valeurs de départ, **aucune n'est une décision d'équipe** : tolérance 5 m (mesure H11 : 81 % des extrémités raccordées de 0,5 à 5 m), dispersion 500 m (muscardin, non vérifié), habitats = zones boisées seulement.

## Ce qui est vérifié / ce qui ne l'est pas

- **Testé** : calcul local de dPC et de gain identique à un recalcul complet ; les 3 cas attendus du protocole (liaison unique > tronçon avec alternative > haie isolée = 0) ; une liaison disparue qui relie deux bois sort en tête ; chaîne complète sur le jeu fictif ; temps estimé ≈ 2-3 min pour 13 000 haies et 590 bois (réseau synthétique).
- **Exécuté sur H11** (55 s) avec 5 variantes de paramètres : voir `resultats_H11/`.
- **Non vérifié** : topologie réelle (croisements sans nœud), fonds de carte IGN (bloqués depuis notre environnement et dans la carte publiée : la carte s'affiche sans fond).
- **Approximation** : distance dans le graphe = de milieu de haie à milieu de haie (comme les graphes d'éléments de Graphab), pas le tracé exact.

## Décisions à prendre par l'équipe (le code les attend en paramètres)

1. Tolérance de raccordement (`tolerance_m`) et distance de dispersion (`dmax_m`), avec leur source.
2. Compter ou non les croissillons (CR) comme connecteurs haie-bois (`natures_haie`).
3. Les haies elles-mêmes comme habitat (`largeur_haie_habitat_m` > 0) ou seulement les bois.
4. Poids du score (`poids_preserver`, `poids_restaurer`) ou affichage de dPC seul (reco du fichier critères).
