> Mise à jour du 8 novembre : les statuts de ce document exploratoire sont complétés par [le registre du socle contrôlé](REGISTRE.md). Les mentions « H11 seul jeu ouvert » ou « à télécharger » ci-dessous décrivent l’état antérieur à la réunion des travaux.

# Liste de téléchargement priorisée (haies) — 07/11/2026

Principe (décision de Marius) : on récupère large, on trie après, et on choisit le territoire pilote selon la qualité mesurée des données.
Règles : un dossier par jeu dans `02_donnees/brut/<id>/`, fichier d'origine intact, un `meta.json` (voir modèle) avec la licence lue sur la fiche officielle. Sans `licence_lue: true`, le jeu est signalé « NON utilisable » et exclu du classement. Aucune donnée personnelle (noms d'observateurs à supprimer à l'import).
Ensuite : `python3 profil_donnees.py --racine 02_donnees` produit `profil/fiches_jeux.md` et `profil/zones_classement.csv`.
Le proxy de Claude bloque ces sites : le téléchargement est à faire par l'équipe. URLs : voir `05_registre_haies.md` et `sources.csv`.

## Tier 1 — haies (pour le graphe)
| ID dossier | Jeu | Pourquoi | Licence lue |
|---|---|---|---|
| H5 | BD Haie nationale (IGN via ZABAL), Shapefile ZIP ~5,5 Mo | lignes de haies, France entière à découper | LO 2.0 (fiche) |
| H3 | Linéaire de haie DRAAF 2016 et 2022, WFS, 5 départements | autre source de lignes (BD TOPO) ; ATTENTION même filiation que H5 | 14-2016 seulement |
| H11 | Natura 2000 FR2502014, 1947/2010/2016 | ancienneté, pilote candidat ; contrôler l'emprise | LO v2.0 |
| H1, H2 | Densité 1 km² 2022 et 2016 (CSV) | contexte, léger | H1 LO ; H2 non lue |
| H4 | Grain bocager 5 m (Calvados 2020, Manche 2022, Orne 2023) | contexte du maillage | LO v2.0 |
| H6, H7 | BD Haie V1/V2 « emprise écologique » | SURFACES, pas des lignes : à ouvrir pour le vérifier, pas pour le graphe | LO v2.0 |

## Tier 2 — habitats, obstacles, eau
| ID dossier | Jeu | Pourquoi | Licence lue |
|---|---|---|---|
| BDFORET | BD Forêt V2 (IGN) | habitats boisés (C2) | LO 2.0 |
| BDTOPO | BD TOPO v3.5 : routes, bâti, cours d'eau (IGN) | obstacles (C6), eau (C7) | LO 2.0 |
| RGEALTI | RGE ALTI 5 m (IGN) | relief, hors score | LO 2.0 |

## Tier 3 — contexte (licence à LIRE avant tout usage)
Occupation du sol 2015-16 Calvados/Manche/Orne ; RPG ; cartographie des habitats Natura 2000 Normandie occidentale ; SRCE / TVB ; OCS GE ; Corine Land Cover ; trame noire (jeux data.gouv) ; Copernicus Small Woody Features ; BD ORTHO historique (1950-1965) ; LiDAR HD (couverture Normandie à vérifier) ; cadastre/parcellaire.

## Tier 4 — à ne pas utiliser avant vérification
H8 (haies financées : licence contradictoire), H9 (aucune licence nommée), ODIN (licence non indiquée ; détail avec compte), toute donnée naturaliste avec noms d'observateurs.

## Modèle de meta.json (dans chaque dossier brut/<id>/)
{"id":"H5","nom":"BD Haie nationale","role":"haie","licence":"Licence Ouverte 2.0","licence_lue":true,"filiation":"BD TOPO + RPG","millesime":"2022"}
role : haie | foret | routes | bati | eau | ocsol | habitat | autre
