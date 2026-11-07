# Datathon 2026 : liste des données à télécharger (07/11/2026)

Périmètre : toute la Normandie (14 Calvados, 27 Eure, 50 Manche, 61 Orne, 76 Seine-Maritime), pas seulement le site pilote. On récupère large, on trie après.
Rangement : un dossier par jeu dans `02_donnees/brut/<ID>/`, fichiers d'origine intacts. Noter pour chaque jeu : URL exacte, date, licence lue sur la fiche.
Colonnes « Lien » : **lue** = j'ai lu la fiche · **vue** = lien trouvé par recherche, page non ouverte · **à chercher** = pas de lien sûr.
Licence : « LO 2.0 » = Licence Ouverte 2.0 (lue sur la fiche). « à lire » = à lire avant d'utiliser et de remettre avec le livrable (le règlement impose de remettre les données utilisées).
Départements : pour les gros jeux (BD TOPO, BD Forêt, OCS GE), prendre au minimum 61 et 14, idéalement les 5.

## A. À télécharger en premier (noyau)
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D01 | Haies et zones boisées Natura 2000 FR2502014 (1947, 2010, 2016) | https://www.data.gouv.fr/datasets/haies-et-zones-boisees-du-site-natura-2000-fr2502014-bocages-et-vergers-du-sud-pays-dauge-normandie | LO 2.0 | **déjà reçu** (chez Rayan, ouvert et contrôlé) |
| D02 | BD Haie IGN, V1 2020 et V2 mars 2024 (lignes, métropole) | https://www.data.gouv.fr/datasets/bd-haie · https://geoservices.ign.fr/bdhaie | LO 2.0 | lue (ressources WMS, WMTS, WFS ; pas de ZIP visible) |
| D03 | BD TOPO IGN (routes, bâti, voies ferrées, hydrographie) | https://www.data.gouv.fr/datasets/bd-topo | LO 2.0 | lue |
| D04 | BD Forêt V2 IGN (habitats boisés) | https://www.data.gouv.fr/datasets/bd-foret-r | LO 2.0 | lue |
| D05 | Zones humides Normandie (inventaire DREAL) | https://www.data.gouv.fr/datasets/zones-humides-normandie · https://www.data.gouv.fr/datasets/zones-humides-normandie-1 | LO 2.0 | lue (SHP direct : https://www.data.gouv.fr/api/1/datasets/r/6c6b7588-6627-4e13-9c62-25b9f04f9218) |
| D06 | Grain bocager 5 m, 4 classes : Orne 2023, Calvados 2020, Manche 2022 | https://www.data.gouv.fr/datasets/grain-bocager-5m-4-classes-2023-orne-normandie · …-2020-calvados-normandie · …-2022-manche-normandie (identifiants à confirmer) | LO 2.0 (Orne lue) | lue pour l'Orne, vue pour le reste ; SHP Orne : https://www.data.gouv.fr/api/1/datasets/r/a9a605a4-7736-4ef8-aeb6-01d5a7302b6a |
| D07 | Mode d'occupation du sol 2015-2016 (14, 50, 61) : Manche « routes fusionnées » trouvé ; ORNE et CALVADOS à retrouver | https://www.datanormandie.fr/visualisation/information/?id=a3e99327-c895-4ffc-81f4-f618e7f9c53a (Manche) | LO 2.0 (Manche) | lue pour la Manche ; Orne/Calvados à chercher sur datanormandie.fr, même série (EPF Normandie / Alisé Géomatique) |

## B. Haies : autres sources, à garder pour comparer et combler
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D08 | BD Haie couche nationale (miroir ZABAL, ZIP ≈ 5,5 Mo) | https://www.data.gouv.fr/datasets/haies-couche-nationale-de-reference-des-haies | LO 2.0 | lue |
| D09 | Densité des haies de Normandie, mailles 1 km² (DREAL, SHP 1,8 Mo) | https://www.data.gouv.fr/datasets/densite-des-haies-de-normandie-bd-haie-normandie · SHP : https://www.data.gouv.fr/api/1/datasets/r/596b7d84-50d6-4bfb-8cc7-8b0666b456d0 | LO 2.0 | lue |
| D10 | Linéaire de haie par département 2016 et 2022 (DRAAF, WFS) | https://carto.datanormandie.fr/geoserver/wfs · couches HAIE:l_haie_lineaire_{014,027,050,061,076}_{2016,2022} (noms non testés) | 14-2016 LO 2.0 ; 9 fiches à lire | vue |
| D11 | Densité de haie 1 km² 2022 et 2016 (DRAAF, CSV) | 2022 : https://www.datanormandie.fr/sites/default/files/dataset/3b6/11e41-d847-4d07-afee-05e78bc1b4a1/l_haie_hexa1km2_r28_2022.csv · 2016 : https://www.datanormandie.fr/sites/default/files/dataset/cad/80fe4-980b-41b8-a26f-15a173461859/l_haie_hexa1km2_r28_2016_2.csv | 2022 LO ; 2016 à lire | lue (2022) |
| D12 | BD Haie V1 2020 et « emprise écologique » V2 2024 (DREAL ; ATTENTION : surfaces, pas des lignes) | V1 : https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=4d8e1d94-e04b-4648-95e4-dee4a4b527c7&dataType=dataset · V2 : https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=93ec7cda-6efa-4fa0-bde1-b64adbf61bee&dataType=dataset | LO 2.0 | lue |
| D13 | Copernicus Small Woody Features (haies, bosquets, arbres, Europe, 5 m) | https://land.copernicus.eu/en/products/high-resolution-layer-small-woody-features | à lire | vue |
| D14 | Étude dynamique bocagère régionale (1 179 cercles de 300 m) et autres haies locales (BD Bocage PNR, baie du Mont-Saint-Michel, Caen-Métropole) | https://www.trameverteetbleuenormandie.fr/IMG/pdf/fic_bocage_etude-evolution_201611.pdf (étude) · données : à chercher sur datanormandie.fr | à lire | vue / à chercher |
| D15 | Haies financées, haies d'instruction réglementaire | à chercher sur datanormandie.fr (fiches H8, H9 du registre) | contradictoire / non nommée | NE PAS UTILISER avant vérification |

## C. Occupation du sol et habitats
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D16 | OCS GE (IGN) occupation du sol à grande échelle | https://www.data.gouv.fr/datasets/ocs-ge · https://geoservices.ign.fr/ocsge | à lire | vue (couverture Normandie à vérifier) |
| D17 | Mode d'occupation du sol 2009, Eure et Seine-Maritime (27, 76) | https://www.data.gouv.fr/en/datasets/mode-doccupation-du-sol-de-la-region-normandie-27-76-en-2009/ | à lire | vue |
| D18 | RPG (parcelles agricoles, prairies, surfaces non agricoles ≈ haies/arbres autour des parcelles) | https://www.data.gouv.fr/datasets/rpg | LO 2.0 | lue |
| D19 | Corine Land Cover 2018 | https://www.data.gouv.fr/datasets/corine-land-cover-2018 · vecteur : https://www.data.gouv.fr/datasets/corine-land-cover-2018-v2020-20u1-vector | à lire | vue |
| D20 | Cartographie des habitats Natura 2000, Normandie occidentale | à chercher : catalogue du Datathon (slides) / data.gouv.fr | à lire | à chercher |
| D21 | Unités paysagères de Normandie | à chercher sur datanormandie.fr (citée dans les slides) | à lire | à chercher |

## D. Zones protégées et trame verte et bleue
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D22 | Natura 2000 : périmètres ZSC/ZPS (INPN) | https://www.data.gouv.fr/datasets/inpn-donnees-du-programme-natura-2000 · https://inpn.mnhn.fr/telechargement/cartes-et-information-geographique/nat/natura · Orne 2022 : https://www.data.gouv.fr/datasets/zone-speciale-de-conservation-zsc-site-dimportance-communautaire-sic-et-proposition-site-dimportance-communautaire-psic-dans-le-departement-de-lorne-en-2022 | à lire | vue |
| D23 | ZNIEFF (INPN) | https://www.data.gouv.fr/datasets/inpn-donnees-du-programme-znieff | à lire | vue |
| D24 | SRCE : réservoirs de biodiversité Normandie | https://www.data.gouv.fr/datasets/srce-reservoirs-de-biodiversite-normandie | à lire | vue |
| D25 | SRCE : corridors Basse-Normandie et Haute-Normandie, cours d'eau Basse-Normandie | https://www.data.gouv.fr/datasets/srce-corridors-basse-normandie · https://www.data.gouv.fr/datasets/srce-corridors-haute-normandie · https://www.data.gouv.fr/datasets/srce-cours-deau-basse-normandie | à lire | vue (échelle 1/50 000 en Calvados, Manche, Orne) |
| D26 | Trame verte et bleue Normandie (page DREAL, couches de la carte dynamique) | https://www.normandie.developpement-durable.gouv.fr/la-trame-verte-et-bleue-en-normandie-a3621.html | à lire | vue |
| D27 | Parc naturel régional Normandie-Maine (périmètres) | https://data.gouv.fr/en/datasets/perimetres-du-parc-geoparc-normandie-maine | à lire | vue |
| D28 | Réserves naturelles régionales de Normandie | https://www.data.gouv.fr/datasets/reserves-naturelles-regionales-normandie | à lire | vue |
| D29 | Espaces naturels sensibles (départements), PNR Perche / Seine / Boucles de Seine, autres PNR | atlas ENS Calvados : https://www.normandie.developpement-durable.gouv.fr/IMG/pdf/atlas-06_ens-cd14.pdf · données : à chercher | à lire | à chercher |
| D30 | Ramsar Normandie | https://www.data.gouv.fr/datasets/zones-ramsar-normandie | à lire | vue |

## E. Eau, obstacles, relief
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D31 | ROE, obstacles à l'écoulement (Orne 2022 et 2023, national) | https://www.data.gouv.fr/datasets/referentiel-des-obstacles-a-lecoulement-roe-pour-les-obstacles-situes-sur-les-cours-deau-du-departement-de-lorne-en-2022 · https://www.data.gouv.fr/datasets/obstacles-a-lecoulement | à lire | vue |
| D32 | Zones humides prélocalisées bassin Seine-Normandie ; milieux prédisposés Seine-Maritime | https://www.data.gouv.fr/datasets/prelocalisation-des-zones-humides-potentielles-dans-le-bassin-seine-normandie · https://data.gouv.fr/en/datasets/milieux-predisposes-a-la-presence-de-zones-humides-en-seine-maritime-normandie | à lire | vue (modèle de prédisposition, pas un inventaire) |
| D33 | RGE ALTI (relief 1 m et 5 m) | https://data.gouv.fr/en/datasets/rge-alti · https://geoservices.ign.fr/rgealti | LO 2.0 | lue |
| D34 | LiDAR HD : MNH (hauteur de végétation, 0,5 m), MNS, nuages de points | https://www.data.gouv.fr/datasets/mnh-lidar-hd · https://www.data.gouv.fr/datasets/mns-lidar-hd · https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_NUAGES-DE-POINTS-LIDAR-HD | LO 2.0 (MNH) | lue (couverture Normandie non vérifiée) |
| D35 | Carte du LiDAR HD par commune (date de vol, couverture) : à télécharger en premier pour savoir où le LiDAR existe | https://www.data.gouv.fr/datasets/carte-du-lidar-hd-de-lign-par-commune-date-du-vol-et-couverture-en-france · CSV 5,2 Mo : https://www.data.gouv.fr/api/1/datasets/r/ff7ab4c2-bf38-45be-beda-d9bd9d71df5e | LO 2.0 | lue |

## F. Espèces et observations
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D36 | ODIN (ANBDD), module Synthèse : export CSV / GeoJSON / SHP | https://odin.anbdd.fr · mode d'emploi : https://odin.anbdd.fr/static_pages/tutoriels | non nommée (charte ODIN) | lue ; faire un export test et vérifier compte, champs, noms d'observateurs |
| D37 | INPN : données d'observation sur les espèces | https://www.data.gouv.fr/datasets/inpn-donnees-dobservation-et-de-suivi-sur-les-especes · https://openobs.mnhn.fr | à lire | vue |
| D38 | GBIF : occurrences en Normandie (téléchargement filtré par zone ; ne garder que CC0 ou CC-BY, écarter CC-BY-NC) | https://www.gbif.org | variable par jeu | à chercher |
| D39 | Données de déplacement de grand rhinolophe (Pinaud et al. 2018, dépôt Dryad) pour valider une distance | à chercher (« Pinaud greater horseshoe bat Dryad ») | à lire | à chercher |
| D40 | Catalogue ONF : données naturalistes et réserves biologiques (cité dans les slides) | à chercher sur le catalogue ONF | à lire | à chercher |

## G. Pressions des activités humaines
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D41 | Trame noire / pollution lumineuse | https://www.data.gouv.fr/datasets/trame-noire · https://www.data.gouv.fr/datasets/nature-trame-noire-qualite-de-lhabitat-des-chiropteres-avec-lumiere · https://www.data.gouv.fr/datasets/nature-trame-noire-enjeux-de-la-pollution-lumineuse-sur-la-trame-verte | à lire | vue (couverture Normandie non vérifiée) |
| D42 | Consommation foncière / artificialisation (Cerema, observatoire de l'artificialisation, ENAF) | https://doc-datafoncier.cerema.fr · bilan Normandie 2025 : https://www.normandie.fr/sites/default/files/2026-04/bilan_enaf_2025.pdf · jeu DataNormandie « cartographie de la consommation foncière » : à chercher | à lire | vue / à chercher |
| D43 | Documents de planification en Normandie (WFS) et prescriptions de haies dans les PLU (Géoportail de l'urbanisme) | https://www.data.gouv.fr/en/datasets/les-documents-de-planification-en-normandie-service-de-de-telechargement-direct-wfs/ · https://www.geoportail-urbanisme.gouv.fr/ | à lire | vue |
| D44 | Parcs éoliens terrestres Normandie | https://www.data.gouv.fr/datasets/les-parcs-eoliens-terrestres-representes-par-des-surfaces-normandie-1 | à lire | vue |
| D45 | Achats de pesticides (BNV-D) par code postal | https://www.data.gouv.fr/datasets/achats-de-pesticides-par-code-postal | à lire | vue |

## H. Fonds de carte et historique
| ID | Base | Lien | Licence | Statut |
|---|---|---|---|---|
| D46 | Admin Express (communes, départements) | https://geoservices.ign.fr/adminexpress | à lire | à chercher (adresse non vérifiée) |
| D47 | Cadastre / parcellaire (Etalab) | https://cadastre.data.gouv.fr | à lire | à chercher (adresse non vérifiée) |
| D48 | BD ORTHO et prises de vues aériennes anciennes (1950-1965) | https://geoservices.ign.fr/bdortho · https://remonterletemps.ign.fr | à lire | à chercher (adresses non vérifiées) |
| D49 | Catalogue des systèmes d'information DREAL et catalogue cartes.gouv.fr (cités dans les slides, pour trouver ce qui manque) | https://cartes.gouv.fr | variable | vue |

## Ordre conseillé si peu de temps
1. D35 (CSV LiDAR par commune, 5 Mo, pour savoir où le LiDAR existe)
2. D03, D04 (BD TOPO, BD Forêt) pour l'Orne puis le Calvados
3. D02 (BD Haie IGN, WFS)
4. D05, D06, D07 (zones humides, grain bocager, occupation du sol)
5. D22 à D26 (Natura 2000, ZNIEFF, SRCE)
6. D36 (export test ODIN)

## Rappels
- Aucune donnée personnelle (noms d'observateurs à supprimer avant tout partage).
- Aucun jeu n'est « utilisable » tant que la licence n'est pas lue sur la fiche ; le règlement impose de remettre les données avec le livrable.
- Mon accès réseau est bloqué sur ces sites : les téléchargements sont à faire par vous (ou via Chrome si vous me donnez l'accord pour chaque téléchargement).
- Les pages ont été lues par un outil qui résume : reconfirmer les chiffres sur la fiche.
