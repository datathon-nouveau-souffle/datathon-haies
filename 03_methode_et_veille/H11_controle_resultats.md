# H11 (Natura 2000 FR2502014) : contrôle sur les vrais fichiers, 07/11/2026
Source : les 6 shapefiles reçus de Rayan (zip GetResource (1)), ouverts par Claude avec geopandas. Originaux non modifiés. Licence lue dans le XML de métadonnées livré avec les fichiers : Licence Ouverte / Open Licence 2.0. Les fichiers eux-mêmes restent chez Rayan (non versionnés ici).

## Faits mesurés [Fait]
- Haies (lignes, Lambert-93) : 21 400 / 18 761 / 18 117 objets en 1947 / 2010 / 2016 ; longueur 2 114,6 / 1 865,9 / 1 796,3 km. Longueur du champ vs géométrie : rapport médian 1,000.
- Zones boisées (surfaces) : 341 / 603 / 610 polygones ; 1 372 / 1 956 / 1 964 ha.
- Emprise WGS84 : lon 0,075–0,517 / lat 48,654–48,815. Géométries invalides : 0.
- Nature (métadonnées) : haie · ZB = « haie devenue friche » (zone boisée) · CR = « croissillon » = haie qui aboutit dans une zone boisée. Comptes 2016 : haie 15 520, CR 1 591, ZB 1 005, zb 1. La métadonnée conseille d'analyser les haies avec les zones boisées. Ne pas compter CR et ZB comme des haies.
- Source des numérisations (métadonnée) : photo-interprétation de la BD ORTHO IGN, sur la zone de l'étude de dynamique bocagère DREAL (pas forcément la limite officielle du site).
- Doublons exacts de géométrie : 0 dans les 3 couches (Rayan en signalait 1 « approximatif » : méthode différente ; les quasi-doublons ne sont pas testés).
- Les `id` NE SONT PAS stables d'une année à l'autre : ids communs 1947/2010 = 18 755 mais géométries identiques = 0 sur 3 000 testés. Ne jamais apparier les millésimes par id : apparier par géométrie.
- Dates `annee_disp` COHÉRENTES : parmi les haies 1947 avec annee_disp = 2010, 0 sont retrouvées à l'identique dans la couche 2010 ; avec 2012 : 169/169 retrouvées ; avec 2016 : 346/346 ; avec 0 : 15 147/15 422 (98,2 %). Lecture : annee_disp = année où la disparition est constatée sur une image ultérieure ; 2012 = date d'une image intermédiaire [Inférence]. Ma note du journal parlant d'« anomalie » est donc à retirer.
- Raccordement des extrémités (2016, échantillon 8 000 extrémités) : à 0,5 m 0,81 · 5 m 0,81 · 10 m 0,82 · 20 m 0,84 · 50 m 0,91 (Nature = haie seule). Environ 19 % des extrémités ne touchent aucune autre ligne à 5 m ; la tolérance de raccord change peu le résultat entre 0,5 et 5 m, davantage au-delà de 10 m.
- Écart médian des « trous » (extrémités à 5–50 m d'une autre ligne) : environ 19 m.

## Ce qui n'est PAS établi
Topologie réelle (croisements sans nœud), quasi-doublons, qualité de la photo-interprétation, comparabilité 1947 (images en noir et blanc) / 2010 / 2016, représentativité hors du site. Les extrémités « libres » incluent de vraies extrémités de haies. Aucun graphe ni dPC calculé.

## Script
analyse_h11.py (dans ce dossier) : python3 analyse_h11.py <racine> avec racine/brut/H11_haies_<année>/*.shp.
