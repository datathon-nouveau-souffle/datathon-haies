# L2 — diagnostic structurel réel de H11 2016

Reprise par une autre IA : [rapport de transmission](RAPPORT_REPRISE_IA.md).

Nouveau calcul exécuté sur H11 : [réseau segmenté et contrôles](RESEAU_SEGMENTS.md), 16 694 segments reliés aux parents. Sortie de travail séparée du contrat de l'interface ; 22 tests réussis.

Suite sur les données déjà livrées : [contrôles des raccordements et copies corrigées](QA_RACCORDEMENTS.md), avec 717 cas localisés, atlas et mesures submillimétriques. Ces contrôles restent séparés des exports du site.

Répond à l'issue #8. Ce sous-dossier appartient au lot de Rayan ; aucun fichier d'Axel, de collecte de Yann ou d'interface de Marius n'est modifié. Le premier export réel v0.2 est fourni dans `05_application/data/`, sans modifier les fixtures ni le code de L5.

## Reproduire

Depuis la racine du dépôt, dans un environnement Python :

```sh
python -m pip install -r 04_pipeline/l2/requirements.txt
python -m unittest discover -s 04_pipeline/l2 -p 'test_*.py' -v
python 04_pipeline/l2/diagnostic.py --h11 02_donnees/brut/H11 --sortie 04_pipeline/l2/sorties_nouvelles
python 04_pipeline/l2/dessiner.py 04_pipeline/l2/sorties_nouvelles 04_pipeline/l2/sorties_nouvelles/carte.png
```

Le dossier de sortie doit être neuf. Les données viennent de la Release `socle-brut-2026-11-07` ; leurs fichiers associés sont identifiés par SHA-256 dans `resultats_reference.json`. Aucun brut n'est modifié.

Sorties locales : `reseau.gpkg` (haies et boisements, Lambert-93), `contacts.csv` (adjacences entre identifiants), `troncons.geojson` (WGS84), `metadata.json` et `diagnostic.json`. Les 15 520 identifiants sont uniques dans ce cliché et traçables au numéro d'enregistrement source ; ils ne sont pas des identifiants de persistance entre années. Aucun export n'est copié automatiquement dans le dossier du site.

## Revue ciblée de la PR d'Axel n°2

Révision relue : `0f767e77aa0cfed61ac532054ad771e5574991a2`. Fichiers examinés : graphe.py, parametres.py, chargement.py, pipeline.py et export.py. Les fonctions de construction de contacts sont réutilisables ; `axel_graphe.py` est une copie **identique** du module de cette révision, pour assurer la traçabilité sans modifier sa branche. Seule `construire_graphe` est appelée ici ; aucune fonction de connectivité PC n'est exécutée.

Points à traiter avant L3 :

- Le graphe représente un **objet entier comme nœud**. Il ne découpe pas les lignes aux croisements. Cela convient à une première exploration des composantes ; les distances des plus courts chemins nécessitent une validation supplémentaire.
- Le poids d'un lien utilise les demi-longueurs des objets plus l'écart : approximation explicitée par Axel, qui peut différer du trajet réel entre points de jonction. Ces poids ne servent à aucun résultat de ce diagnostic.
- Le pipeline complet applique une dispersion de 500 m, une probabilité conventionnelle et des poids égaux par défaut. Ces paramètres ne sont pas adoptés par le lot L2.
- Le chargement d'Axel suppose EPSG:2154 si la projection est absente. Le diagnostic s'arrête dans ce cas et exige une projection déclarée.
- L'export d'Axel simplifie et arrondit les géométries puis peut supprimer celles devenues vides ; vérifier le maintien des identifiants avant de le réutiliser comme contrat du site. Ici, aucune simplification ni suppression d'objet n'est faite.
- Les résultats synthétiques de la PR n°2 ne valent pas exécution sur H11. Cette revue ciblée ne valide pas l'intégralité du pipeline ni dPC.

## Résultats sur les données réelles

Les calculs conservent la géométrie des boisements, filtrent `Nature=haie`, puis testent séparément l'ajout des 1 591 CR comme connecteurs. ZB/zb sont exclus de ces deux graphes, sans réinterpréter leurs dates.

| Tolérance testée | Composantes, haies + bois | Plus grande composante (objets) | Haies sans aucun contact |
|---:|---:|---:|---:|
| 0 m | 1 374 | 689 | 552 |
| 0,5 m | 1 237 | 742 | 498 |
| 2 m | 1 221 | 752 | 495 |
| 5 m | 1 192 | 1 077 | 487 |
| 10 m | 1 077 | 1 546 | 471 |
| 20 m | 709 | 7 261 | 343 |

Ces seuils sont des **scénarios de diagnostic géométrique**, pas des seuils écologiques validés. Aucune tolérance n'est recommandée uniquement parce qu'elle connecte davantage d'objets. À 20 m, la très grande composante illustre le risque d'agrégation par raccords successifs.

À contact exact, l'ajout des CR donne 1 366 composantes ; à 5 m, 1 190. Les contacts haie-bois passent de 1 242 à 2 840 à contact exact avec les CR. Les CR changent donc aussi la relation aux boisements, même si le nombre global de composantes varie peu. Cette comparaison ne décide pas leur traitement final.

Sur 31 040 extrémités des seules haies, 25 144 sont à 5 m ou moins d'une autre haie (81,01 %), et 28 372 à 50 m ou moins (91,40 %). Ce contrôle porte sur toutes les extrémités, sans compter leur propre haie. Il est distinct de l'isolement d'un objet entier : une haie peut avoir une extrémité libre tout en appartenant au réseau.

Parmi les contacts exacts entre haies : 61 paires se croisent en leur intérieur et 8 ont une superposition partielle au sens Shapely. Aucun objet n'est supprimé sur cette base ; ces relations doivent être examinées avant de produire un réseau de segments et des distances de trajet.

## Vérifications et limites

Six tests synthétiques réussis : contacts et croisements intérieurs ; trou non comblé à zéro ; liaison entre deux bois et haie isolée ; égalité des contacts avec une recherche exhaustive ; exclusion de la propre haie dans les distances d'extrémités ; liaison unique versus cycle avec alternative et élément isolé.

Le diagnostic complet comporte 12 graphes réels (six tolérances, avec/sans CR). Les identifiants et les géométries exportés sont contrôlés ; `dpc` est **null partout**, jamais zéro par substitution. La carte et les résultats numériques concernent le secteur d'étude H11, pas toute la Normandie ni un état de terrain 2026.

La représentation par objets peut relier deux contacts par un même boisement sans distance interne. Ni sa traversabilité ni celle des croisements n'est démontrée. Routes, passages dénivelés, validité de terrain et profil d'espèce restent hors de ce diagnostic. La prochaine étape est de discuter la tolérance, les CR et la représentation des jonctions avant toute adoption de dPC.

![Contrôle structurel et sensibilité](carte_diagnostic.png)

## Mise à jour : export minimal v0.2

Voir [le contrat détaillé](CONTRAT_EXPORT_V02.md). Les GeoJSON réels sont maintenant disponibles dans `05_application/data/`, avec `etat`, `nature`, `id=source_uid`, boisements séparés, scénarios vides, dpc et dmax_m null. Le GeoPackage correspondant est livré dans `export_minimal/`, accompagné du manifeste SHA-256 de tous les formats. Le diagnostic conserve une tolérance de contact exacte à 0 m ; aucune distance de dispersion adoptée.

Dix tests réussis (six structurels et quatre contrôles négatifs de contrat) et validation intégrale des données réelles. Commande : `python 04_pipeline/l2/valider_exports.py --data 05_application/data --reseau 04_pipeline/l2/export_minimal/reseau.gpkg`. Les sorties restent dans la PR n°15 pour revue et fusion après les contrats de la n°14.
