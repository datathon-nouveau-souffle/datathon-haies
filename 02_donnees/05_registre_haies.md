# Datathon 2026 — Registre des sources « haies » (v2, 20/10/2026)

> Mise à jour du 8 novembre (repris de la PR n°4 de Rayan) : ce registre liste les jeux haies **candidats** ; ce qui est réellement reçu et contrôlé est dans [06_registre_socle_recu.md](06_registre_socle_recu.md). Les mentions « H11 seul jeu ouvert » ou « à télécharger » ci-dessous décrivent l'état antérieur au socle.

Statut : **inventaire au service du projet haies** (problématique choisie le 07/11, voir `00_PROJET_HAIES_reference.md`).

> **MAJ 07/11 (fin de journée)** : **H11 est le seul jeu ouvert** (6 shapefiles reçus de Rayan, contrôlés avec geopandas : voir `03_methode_et_veille/H11_controle_resultats.md`). Emprise corrigée : ≈ 32 × 18 km (la fiche donnait des bornes beaucoup plus larges, à ignorer). Tous les autres jeux : **0 fichier ouvert**.

> **MAJ 07/11 soir** : sujet fixé. Correspondance critères ↔ jeux : connexions et rôle stratégique = H7, H5, H3 ; évolution historique 1947/2010/2016 = **H11** (Natura 2000 sud Pays d'Auge, seul jeu avec ces 3 dates, candidat territoire pilote) ; haies financées / instruction / PLU (H8, H9, H10) = contexte « action humaine », partiel. Habitats (BD Forêt, occupation du sol), obstacles (BD TOPO), eau, ODIN : **absents de ce registre, à ajouter après lecture des fiches**.
Tags : **Fait** = lu sur une fiche (via un outil de lecture qui résume : confirmer en ouvrant la fiche) ; **Inférence** ; **Reco** ; **Non testé**.

> **MAJ 07/11** : licences lues via l'API DataNormandie 2.0 (JSON fournis par Marius). Nouveau : H15 = LO v2.0 ; H14 (fiche 1947) = LO v2.0 ; H12 (évolution indicateur linéaire) = LO v2.0 ; H10 et H11 confirmés. Les mentions « non lue » du §1 pour ces fiches sont obsolètes. Aucun fichier de données ouvert. `data_rgpd=false` = déclaration du producteur, pas une vérification.

## 1. En 6 lignes
1. **Un seul jeu haies a été ouvert : H11** (reçu de Rayan, non téléchargé depuis le portail ; fichiers non versionnés). Pour tous les autres, champs, qualité et poids réels : inconnus.
2. **Licence Ouverte v2.0 lue sur fiche** pour 11 jeux haies (tableau §2). Reste sans licence lue : linéaires DRAAF 9 fiches sur 10, instruction réglementaire, Baie du Mont-Saint-Michel, autres fiches « dynamique bocagère ».
3. **Nouveau** : « Haies financées » affiche **Licence Ouverte 2.0 sur data.gouv.fr** (DREAL), alors que la fiche DataNormandie n'en nomme aucune. Contradiction à lever en ouvrant la table d'attributs.
4. **Nouveau** : grain bocager = licence lue pour les 5 départements ; BD Bocage PNR = 4 éditions (1945, 2000, 2010, 2020) avec poids connus ; Natura 2000 Pays d'Auge = haies 1947 / 2010 / 2016 avec année d'apparition et de disparition par haie.
5. **Couverture 5 départements, 2 dates (2016, 2022)** : linéaire DRAAF (WFS) et densité 1 km² (CSV). C'est la seule série régionale comparable.
6. **Introuvable** : Caen-Métropole 2012/2016/2020 (cité dans la proposition du 14/10) : absent de la recherche DataNormandie « haie » et de data.gouv. Non vérifié.

## 2. Registre

| # | Jeu | Producteur | Licence lue (Fait) | Couverture / millésimes | Format et poids | Fiche / téléchargement |
|---|---|---|---|---|---|---|
| H1 | Densité carroyée de haie 2022 (hexagones 1 km², m/km²) | DRAAF Normandie | LO v2.0 et 1.0 (fiche lue 18/10) | Région, 2022 | CSV, 30 966 lignes (poids non lu) | CSV : https://www.datanormandie.fr/sites/default/files/dataset/3b6/11e41-d847-4d07-afee-05e78bc1b4a1/l_haie_hexa1km2_r28_2022.csv |
| H2 | Densité carroyée de haie 2016 | DRAAF Normandie | **Non lue** (fiche 2016) | Région, 2016 | CSV | CSV : https://www.datanormandie.fr/sites/default/files/dataset/cad/80fe4-980b-41b8-a26f-15a173461859/l_haie_hexa1km2_r28_2016_2.csv |
| H3 | Linéaire de haie par département, 2016 et 2022 | DRAAF Normandie (BD TOPO végétation, éd. 2016-2 et 2022-1, convertie surfacique → linéaire) | LO v2.0 et 1.0 pour 14-2016 seulement ; **9 fiches non lues** | 14, 27, 50, 61, 76 ; 2016 et 2022 | Pas de fichier listé : **WMS/WFS seulement** | WFS : https://carto.datanormandie.fr/geoserver/wfs , couches `HAIE:l_haie_lineaire_{014,027,050,061,076}_{2016,2022}` (nom exact non testé). Fiches : 14-2016 `61ef5f62-f648-434f-9e66-24c049e33a38`, 14-2022 `7660def6-f41a-47a5-91af-20cd5fba3c3b`, 27-2016 `cd6f538c-342e-40a0-b575-a123ea2ca50a`, 27-2022 `6a80392f-e300-4a8a-8606-bd25e92e0d80`, 50-2016 `05c16fd4-5bb0-48f4-8e45-0bb787fa47ea`, 50-2022 `2c6012fe-0341-45fa-88fc-c9b77ebed1db`, 61-2016 `a9bc8e21-cb54-4b3c-8b62-60696e3f1113`, 61-2022 `2907cb9a-d541-451e-aa88-d591c56de92f`, 76-2016 `ed3617f9-92d7-4ed1-a85e-38bb8241dbe0`, 76-2022 `e0d43e57-d4cc-4f01-9e70-bd04896a1f54` (préfixe https://www.datanormandie.fr/visualisation/information/?id=) |
| H4 | Grain bocager 5 m, 4 classes (vectorisation d'un raster INRAE UMR BAGAP) | DREAL Normandie (méthode INRAE) | **LO v2.0** (fiche 14 lue ; data.gouv : `lov2` pour les 5) | 14 : 2020 ; 27, 50, 76 : 2022 ; 61 : 2023 ; échelle 1/25 000 | Shapefile (poids non indiqué) ; classes non décrites sur la fiche | data.gouv : `grain-bocager-5m-4-classes-2020-calvados-normandie`, `…-2022-manche-…`, `…-2023-orne-…`, `…-2022-eure-…`, `…-2022-seine-maritime-…` (https://www.data.gouv.fr/datasets/<slug>/) ; fiche 14 : `026876b9-06b1-4fe2-ae1d-da0667c820e7` |
| H5 | BD Haie, couche nationale de référence | IGN, publiée par ZABAL / Pays Basque | LO 2.0 | France métropolitaine, créée 18/11/2022, millésime non précisé | CSV ~43 Mo, JSON ~74 Mo, GeoJSON ~67 Mo, **Shapefile ZIP ~5,5 Mo** | https://www.data.gouv.fr/datasets/haies-couche-nationale-de-reference-des-haies |
| H5b | Recensement des haies linéaires en France métropolitaine | SIB (IGN) | LO 2.0 | France, mise à jour 05/10/2026 | **Aucun fichier** : le lien pointe vers la page de téléchargement BD TOPO de l'IGN | https://www.data.gouv.fr/datasets/recensement-des-haies-lineaires-en-france-metropolitaine . Doublon probable de H5 (Inférence) |
| H6 | Emprise écologique des haies, BD Haie V1 2020 | DREAL Normandie | **LO v2.0** (lu 20/10) | Normandie, 2020 | Shapefile (Atom) | https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=4d8e1d94-e04b-4648-95e4-dee4a4b527c7&dataType=dataset |
| H7 | Emprise écologique des haies, BD Haie V2 mars 2024 | DREAL Normandie | LO v2.0 (lu 18/10) | Normandie, 2024 | Shapefile (Atom) | https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=93ec7cda-6efa-4fa0-bde1-b64adbf61bee&dataType=dataset |
| H8 | Haies financées | DREAL Normandie | **LO 2.0 sur data.gouv ; aucune licence nommée sur DataNormandie** | Normandie, 1/5000, « non exhaustif », création 11/10/2024, mise à jour ponctuelle | Shapefile + WFS ; champs non décrits ; bénéficiaires non précisés | Atom : https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=16834f6f-576b-498a-93ef-db9a34f5e4c6&dataType=dataset . data.gouv : `haies-financees-normandie-1` |
| H9 | Haies identifiées lors d'une instruction réglementaire | DREAL Normandie | **Aucune licence nommée** ; absent de la recherche data.gouv « haies » | Normandie, publiée 2025, maj. hebdomadaire | Shapefile (Atom) | Fiche `4bf33941-1393-4534-b905-c0a74b4746c5` |
| H10 | Prescriptions linéaires de haies dans les documents d'urbanisme (GPU) | DREAL Normandie | LO v2.0 (lu 18/10) | Normandie, extraction mensuelle | Shapefile (Atom) | Fiche `bc490c88-356f-411e-971f-f4be2f4e3094` |
| H11 | Haies et zones boisées, Natura 2000 FR2502014 (Bocages et vergers du sud Pays d'Auge) | DREAL Normandie | **LO v2.0** (lu 20/10 sur la fiche, relu dans le XML de métadonnées des fichiers le 07/11) | Zone d'étude de la dynamique bocagère DREAL, pas forcément la limite officielle du site Natura 2000 : **emprise mesurée ≈ 32 × 18 km** (lon 0,075–0,517 / lat 48,654–48,815). **1947, 2010, 2016**, photo-interprétation BD ORTHO, chaque haie porte année d'apparition et de disparition | **Ouvert 07/11** : 6 shapefiles (3 haies lignes + 3 zones boisées), ≈ 12 Mo ; 21 400 / 18 761 / 18 117 lignes. `Nature` : seules les « haie » sont des haies (CR, ZB, zb non) ; `id` instables entre millésimes | https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=fr-120066022-orphan-01add05c-fed6-4238-84fb-662ff75a8b75&dataType=datasetAggregate . WMS sur la fiche `b99f32f8-3f02-4343-ab9e-25eeae9a4bd5` |
| H12 | Analyse statistique de la dynamique bocagère, couche « Haies » | DREAL Normandie | **LO v2.0** (lu 20/10) | Normandie ; les rapports cités couvrent 1972, 1984, 1997-98, 2002, 2006, 2010, 2012 ; **quels millésimes contient le shapefile : non précisé** | Shapefile | https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=fr-120066022-orphan-330b5e2e-692d-43b9-a50c-6a1dc0b1bd7f&dataType=datasetAggregate . Les autres couches (indicateur linéaire/cohérence, cercles statistiques, zones boisées, évolution 1972-2006) : **non lues**, sauf la fiche `5497059a` (évolution de l'indicateur linéaire 1972-2006) = LO v2.0 (API 2.0, lu 07/11) |
| H13 | BD Bocage PNR Normandie-Maine | PNR Normandie-Maine | **LO 2.0** (data.gouv `lov2`) | Territoire du PNR (communes de 50, 53, 61, 72 : **une partie hors Normandie**), éditions 1945, 2000, 2010, 2020 | CSV communal **12,5 Ko** ; 7z : 1945 23,1 Mo, 2000 14,7 Mo, 2010 14,4 Mo, 2020 11,7 Mo, base complète 29,5 Mo ; cahiers des charges PDF | https://www.data.gouv.fr/datasets/bd-bocage-pnr-normandie-maine |
| H14 | Inventaire des haies de la baie du Mont-Saint-Michel, 1947 / 1980 / 2008 | DataNormandie (producteur à lire) | **LO v2.0 pour la fiche 1947** (API 2.0, lu 07/11) ; 1980 et 2008 non lues | Baie du Mont-Saint-Michel | Atom | 1947 `5482c3c8-27c7-4492-9668-0b491e83269d` (Atom id `f3d25368-709b-4dba-8f7d-d761431c5cc6`), 1980 `16e552c3-3c9d-485f-aff6-fad641b9f267` (`d9662e9b-104d-426f-b3f4-cd03c6e689c6`), 2008 `98a8a176-5ecc-4b2c-b866-504277a7a445` (`d6ab686b-74fe-4092-9f52-ae4ad41bf538`) . Atom : https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=<id Atom>&dataType=dataset |
| H15 | Densité des haies BD Haie (D018) | DREAL | **LO v2.0** (API 2.0, lu 07/11) | Normandie, mailles 1 km² calculées depuis BD Haie V1 2020 et V2 mars 2024 | Atom `adec22de-c47d-47c0-b2b4-722bb1431744` | Fiche `619272bc-462b-4f91-a271-33851cd6ceba` . Ne recoupe pas H1/H2 : filiation lue = BD Haie 2020/2024, pas BD TOPO 2016/2022 (Fait, API 2.0, 07/11) |
| H16 | Caen-Métropole : haies 2012 / 2016 / 2020 | Caen-Métropole | **Non trouvée** | Caen et périphérie | — | Cité uniquement dans la proposition du 14/10 |

Hors périmètre (data.gouv, hors Normandie) : haies de Rennes Métropole (ODbL), Troyes Champagne Métropole, SMMAR (Aude). À ne pas confondre.
Documents (PDF, contexte, pas de données) : « Aïe, la Normandie perd ses haies ! » ; GIEC normand 2025 `giec2_haies_bocage_vf_22janv2025.pdf` ; plaquette Agence de l'Eau 2021 ; études 1971-1986 (Bessin, Calvados, Marchesieux, Carrouges…).

## 3. Séries temporelles réellement listées
| Échelle | Dates | Jeux |
|---|---|---|
| 5 départements | 2016, 2022 | H1, H2, H3 |
| 5 départements, millésimes mixtes | 2020 à 2023 | H4 (un seul instantané par département) |
| Région | 2020, 2024 | H6, H7 (dérivés de BD Haie) |
| Local | 1945/47, 2000, 2010, 2020 | H13 (PNR) |
| Local | 1947, 1980, 2008 | H14 (baie du Mont-Saint-Michel) |
| Local | 1947, 2010, 2016 | H11 (Pays d'Auge) |
| Local ou région | 1972 → 2012 | H12 (contenu exact inconnu) |
| Caen | 2012, 2016, 2020 | H16 (non trouvé) |

## 4. Contradictions et trous
| # | Constat | Statut | Action |
|---|---|---|---|
| 1 | H8 : licence nommée sur data.gouv, absente sur DataNormandie. Table d'attributs jamais vue (bénéficiaires ?) | Fait / Non testé | Ouvrir le shapefile avant tout usage (règlement §9) |
| 2 | H6 (V1) : la fiche dit « tampon de 2000 m » ; H7 (V2) : 200 m selon l'audit du 18/10 | Fait | Coquille probable (Inférence) : mesurer sur le fichier |
| 3 | H5 : poids annoncés 43/74/67/5,5 Mo ici, 41/70/64/5 Mo à l'audit du 18/10 | Fait | Mesurer au téléchargement |
| 4 | H5b ne contient pas de fichier : lien vers BD TOPO IGN | Fait | Utiliser H5 |
| 5 | H3 : comparabilité 2016/2022 (deux éditions BD TOPO + conversion) | Fait | Test sur un département avant d'interpréter une évolution |
| 6 | H4 : millésimes 2020/2022/2023 selon le département ; classes non décrites sur la fiche | Fait | Lire la doc INRAE |
| 7 | H13 : le PNR déborde sur 53 et 72 | Fait | Découper sur les communes normandes |
| 8 | Dates « modifié le 26/08/2026 » sur les fiches DREAL = date de moissonnage probable | Inférence | Ne pas dater avec |
| 9 | La recherche DataNormandie « haie » a été coupée à la 39e fiche | Fait | Il peut en manquer. Refaire la requête à la main |
| 10 | Aucune recherche faite sur : aides à la plantation, programmes (Plan haies), suivi de chantiers | Non cherché | À faire si l'équipe le demande |

## 5. À télécharger (ordre de priorité, Reco)
**Léger, 5 départements :** H1, H2 (CSV) ; H7 ; H5 (Shapefile ZIP 5,5 Mo, à découper sur la Normandie).
**Linéaire (WFS, pas de fichier listé) :** Calvados 2016 et 2022 d'abord. QGIS : Couche > Ajouter une couche WFS, URL https://carto.datanormandie.fr/geoserver/wfs . Je peux écrire un script GeoPandas qui télécharge les 10 couches.
**Pour lever les doutes :** H8 (Atom), H6, H11, H12, grain bocager Calvados (H4).
**Séries longues locales :** H13 (CSV communal + 7z 2020 et 1945), H14 (3 Atom).
**À demander ou chercher :** H9 (licence), H16 (Caen-Métropole : site Caen-Métropole / AUCAME, à toi de voir).
Dépôt : `02_donnees/brut/<id>/` (un dossier par jeu, fichier d'origine intact).

## 6. Ce que chaque famille permet techniquement (opérations, pas des angles)
- **H1/H2 :** comparaison maille à maille entre deux dates, jointure avec tout jeu carroyable ou agrégeable à 1 km² ; léger et déjà agrégé.
- **H3/H5 :** longueurs par commune, par maille, par parcelle, par zone tampon ; jointure spatiale avec occupation du sol (OSCOM, RPG, CLC), friches, zonages. Lourd en géométrie.
- **H6/H7 :** intersections (quelles surfaces tombent dans l'emprise écologique) ; surface, pas inventaire de haies.
- **H4 :** attribut de classe par polygone, jointure ou statistique par commune.
- **H8/H9/H10 :** couches « action humaine » (financement, instruction, urbanisme), **partielles** : présence en base ≠ présence réelle.
- **H11/H13/H14 :** chronologie fine mais locale : apparitions, disparitions, types de haies.
- Toute évolution mesurée est à tester contre un artefact de méthode avant d'être présentée.

## 7. Sobriété
Léger : H1/H2, H5 (Shapefile ZIP), CSV communal H13. Lourd : H3 (géométries 1/5000), H5 en JSON/GeoJSON. Poids réels des autres jeux : non mesurés (les fiches indiquent « 0 Mo »).

## C1 : produits réels du 9 novembre 2026

Fait contrôlé : GeoPackages locaux 1947/2010 et réseau L2 2016 accessibles, EPSG:2154, géométries valides, non vides. Licence Ouverte 2.0 relue dans les XML H11 du socle reçu ; aucune acquisition nouvelle. Empreintes : `04_pipeline/c1/reference/controle.json`. Sources intactes.

34 914 haies historiques examinées : 6 224 candidats, 165 indéterminés, 28 525 maintenus. Aucun regroupement entre années, donc pas un décompte de sites de travaux. 13 restaurations isolées à gain structurel positif ; 6 211 gains nuls. Règle et résultats : `04_pipeline/c1/README.md` et DECISION_D03. Classement sensible selon D03. Trois archives déterministes, 517 942 octets au total. Inférence géométrique exploratoire, aucune validation biologique ou foncière.

## Corrections de l’audit final (9 novembre 2026)


Provenance historique corrigée par année et source du périmètre ajoutée ; géométries et valeurs inchangées. Les autres jeux ne sont pas intégrés artificiellement : inventaire et raisons dans docs/mvp/audit/UTILISATION_DONNEES.md et TRACEABILITE_DONNEES.csv. MIT validée par l’équipe pour le code, indépendante des licences de données.

Routes/hydrographie : préparées mais non livrées dans PR40 ; fonctionnalité isolée à la demande de Rayan après revue de Marius, en attente de décision distincte.

## PR41 : repères finalisés à la demande

Rayan autorise la finalisation et la fusion après contrôles. Routes20617/hydro3160 : mêmes entrées et archive que le brouillon, dates du registre, observation non datée. Seuls geometry/source_uid sont lus pour le dessin ; lecture différée à l’activation, copie complète explicite pour le hors ligne. Aucun calcul de graphe ou faisabilité. Les indications de retrait PR40 décrivent la séparation précédente.
