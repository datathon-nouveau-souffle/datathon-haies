> Mise à jour du 8 novembre : les statuts de ce document exploratoire sont complétés par [le registre du socle contrôlé](REGISTRE.md). Les mentions « H11 seul jeu ouvert » ou « à télécharger » ci-dessous décrivent l’état antérieur à la réunion des travaux.

# Complément au répertoire B01–B20 (ajouté par un coéquipier dans le Google Doc « Datathon »)
Rédigé le 07/11/2026. Méthode : fiches officielles relues aujourd'hui via un outil qui RÉSUME les pages (reconfirmer chiffres et licences sur la fiche avant usage). Aucun fichier de données ouvert par moi. Tags : [Fait] lu sur la fiche · [Inférence] · [Reco] · [Non vérifié].

## 1. Ce que dit le coéquipier et que je n'ai pas pu vérifier
- B01 : « six shapefiles reçus (1947, 2010, 2016), champs annee_appa, annee_disp, id, Longueur, Nature, Lambert-93, emprise ≈ 32 × 18 km ». [Non vérifié] : je n'ai pas ces fichiers. Ils sont chez lui ; à déposer dans 02_donnees/brut/H11/ avec meta.json.
- CONTRADICTION à signaler, sans trancher : le registre (05_registre_haies.md) note pour H11 une emprise lat. 48,18–48,97 (≈ 88 km nord-sud) ; le coéquipier lit ≈ 32 × 18 km. Seule l'ouverture du fichier tranche (profil_donnees.py affiche l'emprise WGS84). **RÉSOLU le 07/11 soir** : fichiers ouverts, emprise ≈ 32 × 18 km (lon 0,075–0,517 / lat 48,654–48,815) ; le registre est corrigé.

## 2. Correspondance B ↔ registre H
B01 = H11 · B02 = H5 (source IGN ; H5 est le miroir ZABAL) · B03 BD Forêt · B04 BD TOPO · B05 occupation du sol (OSCOM) · B06 RPG · B07 SRCE · B08 Natura 2000/ZNIEFF · B09 ODIN · B10 zones humides · B11 = H4 · B12 ≈ H1/H2 (+ grille DREAL) · B16 = H10 · B17 = H8, H9, H12–H16 · B18 RGE ALTI + LiDAR HD.

## 3. Compléments par ligne (fiches lues aujourd'hui)
| B | Ce qui est ajouté | Tag |
|---|---|---|
| B02 BD Haie IGN | Licence Ouverte 2.0, producteur IGN, métropole, objets LINÉAIRES obtenus à partir de surfaces ; champs non décrits ; fiche mise à jour le 27/04/2026. V1 2020 = haies/bosquets BD TOPO (images 2004–2015) + RPG (images 2011–2014). V2 mars 2024 = RPG (images 2020–2022) + modèles de surface par corrélation (2020–2022) ; garde les haies V1 confirmées et en ajoute. Ressources listées : WMS, WMTS, WFS (≈ 4,6 Mo) ; je ne vois pas de ZIP shapefile sur le résumé : le WFS est la voie probable. | [Fait] |
| B02 / B06 | La V2 utilise le RPG : B02 et B06 ne sont pas indépendants (même logique que H3/H5 avec la BD TOPO). | [Inférence] |
| B02 vs H7 | Deux objets différents : B02 = lignes IGN ; H7 = « emprise écologique » DREAL (surfaces) dérivée de la BD Haie V2. Le graphe part de lignes. | [Fait + Inférence] |
| B03 BD Forêt, B04 BD TOPO | Licences déjà lues plus tôt : Licence Ouverte 2.0 pour les deux (BD TOPO mise à jour le 06/11/2026). La mention « fiche BD TOPO non relue » peut passer à « lue ». | [Fait] |
| B05 occupation du sol | Fiche retrouvée : « Mode d'occupation du sol à grande échelle de la région Normandie (14, 50, 61) en 2015-2016 – Manche – Routes fusionnées ». Déposant : EPF Normandie ; réalisé par Alisé Géomatique ; Licence Ouverte v2.0 ; shapefile ; Lambert-93 ; échelle 1/5000 ; publié le 23/09/2020. Nomenclature non nommée : deux dimensions, Couverture du sol (CS) et Usage du sol (US). La fiche dit couvrir aussi Calvados, Orne et PNR mais ne donne aucun lien vers eux. Deux recherches n'ont pas trouvé la fiche de l'Orne : à chercher par vous sur datanormandie.fr. | [Fait] / [Non vérifié] pour l'Orne |
| B06 RPG | Licence Ouverte 2.0 ; IGN (production) et ASP (gestion) ; version anonymisée annuelle ; formats ZIP/CSV/ATOM/WMTS. La couche SNA (arbres, haies, bosquets, murs, routes, bâti) couvre une bande d'environ 20 m autour des parcelles PAC, « indicative, incomplète ou approximative ». Millésimes non listés ; dates de la page incohérentes entre elles. | [Fait] |
| B09 ODIN | La page tutoriels indique : module Synthèse, export CSV / GeoJSON / shapefile, pas de compte mentionné sur cette page ; licence NON nommée (charte ODIN, source et date de mise à jour à citer) ; données sensibles exportées dégradées ; précis seulement sur demande par formulaire. Noms d'observateurs : la fiche ne dit pas s'ils sont dans les exports. CONTREDIT ma note antérieure « détail avec compte » : deux pages ODIN, je ne tranche pas ; à tester avec un export réel. | [Fait] / [Non vérifié] |
| B10 zones humides | « Zones Humides – Normandie » (DREAL) : Licence Ouverte 2.0 ; inventaire (photo-interprétation + inventaires terrain) ; shapefile + WFS + WMS ; dernière mise à jour 03/12/2025 ; millésime et départements non précisés. Les « milieux prédisposés » forment un autre jeu (exemple trouvé : Seine-Maritime). La page DREAL citée par le coéquipier n'a pas pu être ouverte (erreur du site). | [Fait] |
| B11 grain bocager Orne 2023 | Licence Ouverte 2.0 ; DREAL Normandie ; shapefile + WFS ; mise à jour 03–04/09/2025 ; les 4 classes ne sont pas décrites sur la fiche (voir chloe.inrae.fr/grain-bocager). | [Fait] |
| B12 densité | « Densité des haies de Normandie » : Licence Ouverte 2.0 ; DREAL ; mailles de 1 km² (pas de cercles) ; shapefile 1,8 Mo ; calculée sur BD Haie V1 2020 et V2 2024 ; mise à jour 16/10/2024. Même filiation que B02. | [Fait] |
| B16 GPU | La page d'accueil ne donne ni licence ni formats de téléchargement des prescriptions : rien de vérifié. | [Non vérifié] |
| B18 LiDAR HD | MNH LiDAR HD : Licence Ouverte 2.0, GeoTIFF au pas de 0,5 m, dalles de 1 km, couverture France annoncée « d'ici 2026 » ; la page ne parle pas de la Normandie. Jeu « carte du LiDAR HD par commune » (TerraLab, Licence Ouverte 2.0, CSV 5,2 Mo) : au 06/09/2026, 78 % de la surface des communes françaises est publiée ; une ligne par commune. Vérifier la couverture des communes du pilote dans ce CSV avant de compter dessus. | [Fait] |
| B18 / critère P1 | PISTE DE DONNÉE, pas une conclusion : un modèle de hauteur (MNH) est la seule source ouverte repérée qui pourrait documenter la hauteur de la végétation (critère P1 « structure », jusqu'ici sans donnée). Limites : le MNH mêle haies, arbres isolés et bâti ; date de vol à lire dans le CSV par commune. | [Inférence] |

## 4. Non relus aujourd'hui (rien ajouté) : B07, B08, B13, B14, B15, B17, B19, B20.
Licences et couvertures restent « à vérifier ». B19 et B20 : aucun jeu ouvert contrôlé, à afficher comme lacunes.

## 5. Pistes absentes des deux listes (non vérifiées, pour que personne ne les oublie)
Prises de vues aériennes anciennes IGN (ancienneté, critère C5) · Copernicus Small Woody Features (haies à grande échelle) · cadastre/parcellaire · mares · ROE (obstacles sur cours d'eau). Licences et couverture non lues.

## 6. États (vocabulaire du coéquipier)
Fichier reçu (chez lui, non contrôlé par moi) : B01. Fiche consultée avec licence lue : B02, B03, B04, B05 (Manche seulement), B06, B10, B11, B12, B18. Piste : tous les autres.
Prochaine action par ligne : dépôt de B01 dans brut/H11/ puis profil_donnees.py ; téléchargement de B02 (WFS), B03, B04, B10, B11 à faire par vous (proxy bloque Claude) ; retrouver la fiche OSCOM Orne ; tester un export ODIN réel.
