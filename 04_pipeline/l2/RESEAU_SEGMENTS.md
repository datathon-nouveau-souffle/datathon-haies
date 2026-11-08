# Réseau segmenté H11 2016 — sortie de travail L2

Cette livraison prépare les jonctions nécessaires aux distances de trajet. Elle ne change ni le contrat v0.2 ni les exports de `05_application/data/`. Le tronçon du site reste l'objet source entier ; un segment de calcul a son propre `segment_id` et conserve `source_uid` comme parent.

## Fichiers

`segmentation_reference/reseau_segments.gpkg` contient les couches `segments` et `noeuds`, en EPSG:2154. `contacts_bois.csv` relie les nœuds aux identifiants des boisements H11. Les géométries des boisements restent dans l'export minimal existant. `parents.csv` conserve les longueurs source, support et somme des segments, ainsi que l'indication de correction d'un retracé. `resume.json` contient les paramètres et empreintes des sources ; `verification.json` décrit la relecture des fichiers ; `manifest.json` contient leurs tailles et SHA-256.

| Champ | Sens |
|---|---|
| segment_id | Identifiant enfant déterministe pour ce cliché et cet algorithme |
| source_uid | Identifiant de l'objet H11 parent ; jointure avec l'export du site |
| noeud_debut / noeud_fin | Références à noeud_id, sans orientation écologique |
| longueur_m | Longueur géométrique du segment en Lambert-93 |
| noeud_id | Identifiant technique, stable à entrées et algorithme identiques |

Ne pas apparier ces identifiants techniques entre millésimes ou versions modifiées du jeu.

## Traitement et résultat mesuré

Les contacts exacts entre haies et les limites des contacts avec les boisements déterminent les coupures. Aucun écart entre deux lignes n'est comblé. Un epsilon de calcul de 1e-8 m regroupe uniquement des positions sur une même ligne ; ce n'est ni une tolérance de raccord entre lignes ni une distance de déplacement.

- 15 520 parents deviennent **16 694 segments**, avec **17 344 nœuds** et **2 089 relations nœud–boisement**.
- 1 739 composantes pour les seules haies ; **1 374** avec les relations aux 610 boisements. La partition complète des parents et boisements est identique avant/après découpe, pas seulement le nombre de composantes.
- Somme des longueurs de support : 1 697 278,316646 m. Conservation vérifiée pour chaque parent à 1e-6 m ; erreur maximale de coordonnées aux jonctions inférieure à 1e-6 m.
- Trois retracés sont dédoublés uniquement dans cette copie de travail, avec contrôle d'égalité topologique du support. Écart cumulé avec le parcours source : 233,064648 m. Les longueurs sources restent dans `parents.csv` ; les originaux et exports du site sont intacts.
- Onze paires comportent un recouvrement. Les parents et leurs segments restent distincts : la somme des longueurs n'est donc pas une longueur d'union spatiale sans doublons.

## Reproduction et contrôles

Depuis la racine du dépôt, dans l'environnement du socle :

```sh
python -m unittest discover -s 04_pipeline/l2 -p 'test_*.py' -v
python 04_pipeline/l2/noder_reseau.py --h11 02_donnees/brut/H11 --sortie 04_pipeline/l2/sorties_segments_reproduction
python 04_pipeline/l2/verifier_segments.py --h11 02_donnees/brut/H11 --dossier 04_pipeline/l2/sorties_segments_reproduction
```

Le dossier de calcul doit être neuf. Sept tests de découpage complètent les quinze tests existants : croisement en X, jonction en T, écart de 1 µm non raccordé, retracé, recouvrement, contact avec boisement et boucle. **22 tests réussis**. La relecture du GeoPackage et des CSV contrôle identifiants, références, géométries, longueurs et empreintes des sources.

Environnement effectivement exécuté : Python 3.9.6, Shapely 2.0.7, GeoPandas 1.0.1, NetworkX 3.2.1. Cela valide ce chemin L2 isolé ; cela ne valide pas l'environnement complet du pipeline Axel, dont les dépendances demandent Shapely 2.1.

## Limites et suite

Les boisements servent ici à tester les composantes, sans distance de traversée ni point de passage écologique validé. CR exclus. Aucun obstacle régional ou effet d'espèce n'est introduit. Les contacts exacts et les copies sans retracé ne sont pas une validation de terrain. `dpc` reste null ; aucun scénario n'est calculé. La livraison permet de poursuivre la revue des distances et de L3, après accord sur ces choix. Marius continue à utiliser les exports v0.2 existants.
