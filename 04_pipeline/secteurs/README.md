# Secteurs F02/F06 — préparation reproductible

Exécuté le 8 novembre 2026 avec l’environnement Python du socle (GeoPandas 1.0.1, Shapely 2.0.7), sans mise à jour. Sources originales et exports L2 inchangés.

## Entrées contrôlées

- Communes : [Release D46](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/download/donnees-regionales-2026-11-08/D46_commune_normandie_20261108.zip), SHA-256 `2602386c6f973ca1ebf668a274617d12923f41046ca1ccee55b2669b89296ba2`. Extraire `page_000000000.geojson` (2 644 communes, EPSG:2154) et `PROVENANCE.json` dans un dossier neuf. Archive locale non versionnée. [Fiche IGN et Licence Ouverte 2.0](https://www.data.gouv.fr/datasets/admin-express-admin-express-cog-admin-express-cog-carto-admin-express-cog-carto-pe-admin-express-cog-carto-plus-pe) relues.
- Périmètre officiel : `02_donnees/preparees/site_FR2502014.gpkg`, à reconstituer selon GUIDE_SOCLE si absent. Pas de rectangle englobant ni de tampon substitué au périmètre.
- Réseau métrique : `04_pipeline/l2/export_minimal/reseau.gpkg`, couches `haies_contacts_exacts` et `boisements`. ID et mesures d’origine conservés. Aucune normalisation de composante_id dans cette étape.
- Empreintes exactes et écarts mesurés : `controle.json`. Aucun appariement historique ni indicateur écologique calculé.

## Commandes exécutées

Depuis la racine, dans l’environnement du socle :

```sh
python -m unittest discover -s 04_pipeline/l2 -p 'test_*.py' -v
python -m unittest discover -s 04_pipeline/secteurs -p 'test_*.py' -v
python 04_pipeline/secteurs/preparer.py --communes /tmp/haies-D46-extrait/page_000000000.geojson --pilote ../02_donnees/preparees/site_FR2502014.gpkg --reseau 04_pipeline/l2/export_minimal/reseau.gpkg --sortie 05_application/data
```

Les chemins d’entrée sont des arguments, à adapter aux copies vérifiées ; le chemin parent ci-dessus correspond à la session de contrôle. Résultats : 22 tests L2, 3 tests de secteurs ; 29 communes réelles. Le script produit uniquement `communes.geojson` et `secteurs.json`. `sources.json` et le manifeste décrivent ces nouveaux produits ; les quatre fichiers du cœur L2 ne sont pas réécrits. `controle.json` contient la sortie de contrôle réelle de la commande.

## Règles de mesure, version 1

Tout calcul se fait en EPSG:2154. Le secteur communal est l’intersection commune ∩ périmètre officiel. Les communes dont une partie dépasse ce périmètre portent `partielle`. Les contours administratifs sont ceux de 2026 ; les haies et boisements restent l’état 2016, pas le terrain actuel.

Le linéaire est la longueur de l’union géométrique des haies `nature=haie`, après intersection. Un retracé ou une superposition exacte n’est donc pas compté deux fois. Une ligne située exactement sur une frontière est attribuée au premier code INSEE dans l’ordre croissant, pour conserver la somme. Cette règle est explicite dans le contrat. Le nombre d’objets compte chaque ID source ayant une intersection de longueur positive : un objet traversant peut compter dans plusieurs communes, et ces nombres ne sont pas additifs. CR/ZB ne sont pas inclus dans le linéaire des haies.

Les surfaces boisées sont l’aire de l’union des polygones intersectés, sans double compte. Une simple limite sans surface est exclue. On ne déduit ni densité ni fragmentation de ces chiffres ; `fragmentation=null`.

Les géométries communales destinées à l’affichage sont simplifiées à 5 m puis exportées en longitude/latitude. Les mesures restent celles des géométries métriques non simplifiées. Les statistiques ne dépendent ni du zoom ni des filtres visuels. Aucun paramètre D01–D03 n’est fixé.

## Contrôles

Géométries valides/non vides, unicité des codes, couverture du pilote et absence de superpositions surfaciques communales (tolérance de contrôle 1 m²). Conservation réelle des longueurs et surfaces entre 29 secteurs et leur union ; écarts flottants enregistrés dans `controle.json`. Tests synthétiques : haie traversante, frontière partagée, polygones boisés superposés, objet hors secteur. Ces contrôles n’attestent pas l’exactitude écologique ou de terrain.
