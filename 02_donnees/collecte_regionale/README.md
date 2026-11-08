# Collecte régionale — état au 8 novembre 2026

**Pour développer le MVP : [périmètre retenu et consignes modèle / carte](../../MVP_PERIMETRE.md).** H11 dans l’Orne, état 2016, deux couches de départ ; [kit de 1,12 Mo](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/download/donnees-regionales-2026-11-08/MVP_H11_2016_minimal_sources_20261108.zip). [Comparaison des périmètres et limites](ANALYSE_PERIMETRES_MVP.md).

**Collecte suspendue à la demande de Yann : 24 archives complètes livrées, bâti régional laissé incomplet et caches conservés.** Le bâti local du pilote est déjà reçu dans le socle. Les mentions « en cours » conservées plus bas décrivent l’état d’acquisition incomplet ; aucun collecteur ne tourne désormais. Voir [PAUSE_COLLECTE.json](PAUSE_COLLECTE.json).

**Socle pilote reçu depuis la livraison de Rayan :** ZIP de 242 274 808 octets, SHA-256 conforme, contrôle hors réseau des 13 sources réussi et 43/43 empreintes individuelles H11 conformes. Voir [la livraison source](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/socle-brut-2026-11-07) ; aucun second upload de cette archive. Les [nouvelles archives régionales](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/donnees-regionales-2026-11-08) sont distinctes du socle pilote.

Ce ZIP contient aussi les **archives producteur régionales** des zones humides, grain bocager Orne, habitats Natura occidentaux, périmètres Natura et corridors SRCE Basse-Normandie. Elles ont été revérifiées individuellement (SHA-256 et CRC), et ne doivent pas être téléchargées en double malgré les erreurs 503 constatées sur leur accès producteur. [Chemins exacts et empreintes](ARCHIVES_REGIONALES_DANS_SOCLE.json). Les GeoJSON IGN/MOS déjà présents dans le socle restent des extractions du pilote ; ils ne remplacent pas nos acquisitions sur toute la région.

Les scripts complémentaires sont regroupés sous `02_donnees/collecte_regionale/scripts/`, conformément au périmètre L1 proposé dans PLAN_MVP.md (PR #14). Aucun code réseau, indicateur ou application des autres lots n'est développé ici.

Fond administratif D46 : les 2 644 communes et les cinq départements normands ADMIN EXPRESS COG 2026 sont reçus et livrés. Le filtre serveur `code_insee_de_la_region='28'` exclut les territoires voisins ; les objets sont conservés entiers en EPSG:2154. Pas de géométrie invalide, vide ou nulle dans ces deux réceptions. Le contour régional était déjà disponible.

Les archives départementales DataNormandie sont contrôlées contre le nombre annoncé par WFS hits, avec CRC, projection et comptes SHX/DBF ; les types NULL sont comptés. Les réceptions en GeoJSON WFS ont en plus une sélection par intersection avec la Normandie. Ce sont deux formats distincts : lire le champ `scope` du manifeste. La validité géométrique exhaustive et l'unicité inter-tranches ne sont pas vérifiées pour les archives brutes ; une réception complète ne signifie pas que la couche est prête pour un graphe.

Trois archives D14 de dynamique bocagère déjà présentes dans la copie historique sont réutilisées sans modification, avec licence LO2 relue dans leur fiche archivée, CRC et lecture SHP/DBF contrôlés. Ce sont des échantillons/cercles et indicateurs historiques, pas un réseau régional exhaustif. Voir [D14_REPRISE.json](D14_REPRISE.json).

Les deux CSV D11 de densité de haies 2016/2022 sont reçus intégralement : 30 966 lignes chacun, licence LO2 confirmée séparément, champs contrôlés, empreintes et URL dans [D11_RECEPTION.json](D11_RECEPTION.json). Ces agrégats ne remplacent pas des lignes de haies et ne prouvent pas la comparabilité temporelle des sources.

RPG 2024 : les prairies permanentes sont livrées sous forme d’une **copie dérivée sans identifiants d’exploitation**. L’archive brute, brièvement publiée puis retirée après revue du champ PACAGE, reste locale. Les 198 430 géométries livrées ont été comparées une à une aux sélections sources : toutes identiques ; seuls huit attributs de cultures/couverture/bio/éligibilité sont conservés, avec de nouveaux identifiants séquentiels. Aucun PACAGE, numéro d’îlot, de parcelle ou IUP source n’est conservé dans les objets livrés. Voir [la revue des champs](D18_REVUE_CHAMPS.json) et [le contrôle de la copie](D18_CONTROLE_DERIVE.json). La catégorie agricole ne mesure pas la qualité biologique d’une prairie.

D45 : douze extraits BNV-D 2013–2024, 1 366 139 lignes agrégées au total, reçus depuis la source OFB en LO2 et filtrés par code postal acheteur. Les originaux nationaux restent locaux ; leurs empreintes et les transformations sont documentées dans [D45_RECEPTION.json](D45_RECEPTION.json). Les fichiers normands conservent les masques et valeurs sources. Le code postal d'achat n'est ni la parcelle ni la quantité effectivement appliquée ; aucun effet biologique ou lien causal avec les haies n'est calculé.

**Écart de source à examiner avant comparaison temporelle :** le service nommé Eure 2016 annonce 2 731 569 enregistrements, contre 52 293 pour Eure 2022. Les réceptions sont contrôlées contre ces comptes, sans les traduire en évolution réelle. Le jeu 2016 contient aussi des géométries invalides et vides signalées dans son manifeste ; aucun nettoyage arbitraire n'a été effectué. Les limites géographiques précises, la segmentation et les éventuels doublons doivent être examinés avant exploitation de cette série.

Voir aussi [les couches WFS entièrement reçues](WFS_RECUS.md), [les liens de téléchargement manuel](TELECHARGEMENTS_MANUELS.md) et les [couches configurées](wfs_jobs.json). Les couches en cours ne sont pas des réceptions complètes. Une première vérification des licences DataNormandie confirme les dix linéaires de haies 2016/2022 et MOS 14/50/61 ; le tableau ci-dessous distingue les réceptions actuelles des acquisitions encore ouvertes. Les premiers essais d’archives restent dans `acquisitions.json` ; leurs erreurs historiques ne remplacent pas les réceptions ultérieures.

Périmètre demandé par Yann : collecte large sur les cinq départements normands, centralisée dans ce dépôt. La collecte reste partielle ; le socle H11 est reçu, les trois MOS et les dix couches départementales de haies sont livrés. Haies IGN et routes sont reçues ; le bâti IGN est suspendu et incomplet.

| ID | Jeu | État de ce lot |
|---|---|---|
| D01 | Haies et zones boisées Natura 2000 FR2502014 (1947, 2010, 2016) | reçu dans le socle de Rayan, 43/43 empreintes H11 conformes |
| D02 | BD Haie IGN, V1 2020 et V2 mars 2024 (lignes, métropole) | BDTOPO_V3:haie reçu : 2 059 653 objets sélectionnés ; autres versions BD Haie non assimilées à cette couche |
| D03 | BD TOPO IGN (routes, bâti, voies ferrées, hydrographie) | hydrographie et rail livrés ; routes reçues (986 983 objets sélectionnés) ; bâtiments suspendus, incomplets |
| D04 | BD Forêt V2 IGN (habitats boisés) | livré : 65 800 objets sélectionnés |
| D05 | Zones humides Normandie (inventaire DREAL) | archive producteur reçue dans le socle de Rayan |
| D06 | Grain bocager 5 m, 4 classes : Orne 2023, Calvados 2020, Manche 2022 | archive Orne reçue dans le socle ; Calvados/Manche restent à récupérer |
| D07 | Mode d'occupation du sol 2015-2016 (14, 50, 61) : Manche « routes fusionnées » trouvé ; ORNE et CALVADOS à retrouver | MOS 14/50/61 complets livrés ; licences LO2 relues séparément |
| D08 | BD Haie couche nationale (miroir ZABAL, ZIP ≈ 5,5 Mo) | à instruire ; aucun fichier publié dans ce lot |
| D09 | Densité des haies de Normandie, mailles 1 km² (DREAL, SHP 1,8 Mo) | échec accès ou réception partielle |
| D10 | Linéaire de haie par département 2016 et 2022 (DRAAF, WFS) | dix couches 2016/2022 livrées ; anomalie de compte Eure 2016 signalée |
| D11 | Densité de haie 1 km² 2022 et 2016 (DRAAF, CSV) | deux CSV complets reçus : 30 966 lignes par millésime |
| D12 | BD Haie V1 2020 et « emprise écologique » V2 2024 (DREAL ; ATTENTION : surfaces, pas des lignes) | à instruire ; aucun fichier publié dans ce lot |
| D13 | Copernicus Small Woody Features (haies, bosquets, arbres, Europe, 5 m) | à instruire ; aucun fichier publié dans ce lot |
| D14 | Étude dynamique bocagère régionale (1 179 cercles de 300 m) et autres haies locales (BD Bocage PNR, baie du Mont-Saint-Michel, Caen-Métropole) | trois archives historiques réutilisées et contrôlées ; autres inventaires non reçus |
| D15 | Haies financées, haies d'instruction réglementaire | à instruire ; aucun fichier publié dans ce lot |
| D16 | OCS GE (IGN) occupation du sol à grande échelle | à instruire ; aucun fichier publié dans ce lot |
| D17 | Mode d'occupation du sol 2009, Eure et Seine-Maritime (27, 76) | à instruire ; aucun fichier publié dans ce lot |
| D18 | RPG (parcelles agricoles, prairies, surfaces non agricoles ≈ haies/arbres autour des parcelles) | prairies 2024 sans identifiants (198 430 objets) et parcelles 2024 (528 950 objets) reçues ; autres composantes non reçues |
| D19 | Corine Land Cover 2018 | à instruire ; aucun fichier publié dans ce lot |
| D20 | Cartographie des habitats Natura 2000, Normandie occidentale | archive producteur occidentale reçue dans le socle |
| D21 | Unités paysagères de Normandie | à instruire ; aucun fichier publié dans ce lot |
| D22 | Natura 2000 : périmètres ZSC/ZPS (INPN) | archive Natura Habitats reçue dans le socle ; ne pas présumer tous les autres périmètres |
| D23 | ZNIEFF (INPN) | ZNIEFF I et II livrées |
| D24 | SRCE : réservoirs de biodiversité Normandie | échec accès ou réception partielle |
| D25 | SRCE : corridors Basse-Normandie et Haute-Normandie, cours d'eau Basse-Normandie | archive Basse-Normandie reçue dans le socle ; autres composantes restent à récupérer |
| D26 | Trame verte et bleue Normandie (page DREAL, couches de la carte dynamique) | à instruire ; aucun fichier publié dans ce lot |
| D27 | Parc naturel régional Normandie-Maine (périmètres) | reçu |
| D28 | Réserves naturelles régionales de Normandie | à instruire ; aucun fichier publié dans ce lot |
| D29 | Espaces naturels sensibles (départements), PNR Perche / Seine / Boucles de Seine, autres PNR | à instruire ; aucun fichier publié dans ce lot |
| D30 | Ramsar Normandie | échec accès ou réception partielle |
| D31 | ROE, obstacles à l'écoulement (Orne 2022 et 2023, national) | à instruire ; aucun fichier publié dans ce lot |
| D32 | Zones humides prélocalisées bassin Seine-Normandie ; milieux prédisposés Seine-Maritime | échec accès ou réception partielle |
| D33 | RGE ALTI (relief 1 m et 5 m) | à instruire ; aucun fichier publié dans ce lot |
| D34 | LiDAR HD : MNH (hauteur de végétation, 0,5 m), MNS, nuages de points | à instruire ; aucun fichier publié dans ce lot |
| D35 | Carte du LiDAR HD par commune (date de vol, couverture) : à télécharger en premier pour savoir où le LiDAR existe | reçu |
| D36 | ODIN (ANBDD), module Synthèse : export CSV / GeoJSON / SHP | à instruire ; aucun fichier publié dans ce lot |
| D37 | INPN : données d'observation sur les espèces | à instruire ; aucun fichier publié dans ce lot |
| D38 | GBIF : occurrences en Normandie (téléchargement filtré par zone ; ne garder que CC0 ou CC-BY, écarter CC-BY-NC) | à instruire ; aucun fichier publié dans ce lot |
| D39 | Données de déplacement de grand rhinolophe (Pinaud et al. 2018, dépôt Dryad) pour valider une distance | à instruire ; aucun fichier publié dans ce lot |
| D40 | Catalogue ONF : données naturalistes et réserves biologiques (cité dans les slides) | à instruire ; aucun fichier publié dans ce lot |
| D41 | Trame noire / pollution lumineuse | à instruire ; aucun fichier publié dans ce lot |
| D42 | Consommation foncière / artificialisation (Cerema, observatoire de l'artificialisation, ENAF) | à instruire ; aucun fichier publié dans ce lot |
| D43 | Documents de planification en Normandie (WFS) et prescriptions de haies dans les PLU (Géoportail de l'urbanisme) | à instruire ; aucun fichier publié dans ce lot |
| D44 | Parcs éoliens terrestres Normandie | échec accès ou réception partielle |
| D45 | Achats de pesticides (BNV-D) par code postal | douze extraits BNV-D 2013–2024 reçus ; filtre par code postal acheteur, pas par lieu d’application |
| D46 | Admin Express (communes, départements) | communes (2 644), départements (5) et région reçus ; édition 2026 |
| D47 | Cadastre / parcellaire (Etalab) | à instruire ; aucun fichier publié dans ce lot |
| D48 | BD ORTHO et prises de vues aériennes anciennes (1950-1965) | à instruire ; aucun fichier publié dans ce lot |
| D49 | Catalogue des systèmes d'information DREAL et catalogue cartes.gouv.fr (cités dans les slides, pour trouver ce qui manque) | à instruire ; aucun fichier publié dans ce lot |

## Reçus et publiés

- D35 : CSV source France et extrait exact 14/27/50/61/76 dans processed/. Licence Ouverte 2.0 lue sur la fiche ; date, URL et empreinte dans le manifeste. Le producteur de ce tableau communal est celui de sa fiche, pas une attribution arbitraire à IGN.
- D27 : périmètre du PNR Normandie-Maine 2025 (archive 7z originale, CRC contrôlé, shapefile ouvert : un objet). Ce périmètre dépasse la région ; il ne représente pas tous les espaces protégés normands.

## Échecs et corrections concrètes

- 15 acquisitions Atom DREAL ont renvoyé HTTP 503. Elles sont non reçues, jamais remplacées par une page HTML. Reprendre via les URL des manifestes quand le service revient, ou sélectionner un service officiel alternatif avec licence et couverture vérifiées.
- Les GetCapabilities IGN et DataNormandie fonctionnent. DataNormandie expose les dix couches de haies 2016/2022 des cinq départements et MOS 14/50/61 : les données ne sont pas encore téléchargées dans ce lot. Les neuf licences D10 restantes doivent être lues avant leur publication.
- Certaines fiches ont notspecified ou une licence générique : aucune donnée correspondante publiée. La fiche Corine 2018 pointée dans la liste dessert Dijon, et le miroir ZABAL des haies n’est pas une couverture normande démontrée : ne pas télécharger ces ressources comme si elles couvraient la Normandie.
- Pour BD TOPO, BD Forêt, OCS GE et les rasters LiDAR/ALTI/orthophoto : choisir les ressources départementales et un stockage adapté aux volumes après mesure ; un service de visualisation WMS/WMTS n’est pas un fichier analytique.
- ODIN et données naturalistes : contrôle de licence, accès, sensibilité et suppression des attributs personnels requis avant acquisition/partage.

## Reproduire

Les scripts dans `02_donnees/collecte_regionale/scripts/` utilisent la bibliothèque standard Python. Les réponses complètes des fiches (susceptibles de contenir des contacts) et les nouveaux téléchargements restent dans `02_donnees/collecte_regionale/local/`, ignoré par Git, avant contrôle. Les fiches partagées ne conservent que titre, producteur institutionnel, licence, ressources et empreinte de la réponse.

```text
python 02_donnees/collecte_regionale/scripts/collecter_catalogue.py
python 02_donnees/collecte_regionale/scripts/collecter_fichiers.py
```

L’extraction D35 est reproduite par `02_donnees/collecte_regionale/scripts/extraire_lidar_normandie.py`. Les originaux publiés ne sont pas modifiés. Les dossiers bruts D27/D35 sont les seules nouvelles exceptions Git de ce lot.

Les géométries, topologie, paramètres de dispersion et indicateurs biologiques ne sont pas validés par cette collecte. Les rapports du socle de Rayan restent distincts des réceptions mesurées ici.

## Reprise des trois collectes IGN

Le collecteur conserve les pages brutes compressées et leur SHA-256 dans le dossier local ignoré par Git. `--prefetch 4` anticipe au plus quatre pages par couche, avec traitement dans l’ordre, contrôle des totaux et des identifiants. Ne lancer qu’une instance pour une même couche.

```powershell
python 02_donnees/collecte_regionale/scripts/collecter_wfs.py --only D02_haie D03_routes D03_bati --workers 3 --prefetch 4
```

Deux tests sur données fictives vérifient la conservation des pages et données malgré des réponses désordonnées, et le refus de livraison en cas d’identifiant répété. Ils ne valident ni la géométrie des sources réelles ni un modèle écologique. Une couche n’est complète que lorsque son `result.json` et son archive vérifiée existent ; le cache seul ne suffit pas.
