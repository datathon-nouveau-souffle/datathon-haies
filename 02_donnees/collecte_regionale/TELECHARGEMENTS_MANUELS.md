# Liens pour les données à récupérer manuellement

Collecte demandée sur toute la Normandie : Calvados (14), Eure (27), Manche (50), Orne (61), Seine-Maritime (76). Conserver les archives d'origine et noter URL, date et SHA-256. Une fiche n'est pas une preuve qu'un fichier est reçu.

## Priorité : archive H11 déjà chez Rayan

- [H11 — fiche officielle, six couches 1947/2010/2016](https://www.data.gouv.fr/datasets/haies-et-zones-boisees-du-site-natura-2000-fr2502014-bocages-et-vergers-du-sud-pays-dauge-normandie).
- [H11 — téléchargement direct du lot](https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id=fr-120066022-orphan-01add05c-fed6-4238-84fb-662ff75a8b75&dataType=datasetAggregate).

Cet accès a renvoyé HTTP 503 pendant notre collecte. Le navigateur peut rencontrer la même panne. La solution immédiate est de récupérer auprès de Rayan les 43 fichiers originaux déjà contrôlés et leurs empreintes. Les conserver ensemble dans `02_donnees/brut/H11/` ; ne pas envoyer uniquement le .shp sans .dbf/.shx/.prj et métadonnées.

## Gros jeux IGN — téléchargements par département

Ces pages officielles donnent les archives à choisir. Récupérer d'abord 61 et 14, puis 27/50/76. Les WFS régionaux en cours de collecte ne remplacent pas un millésime historique ou une archive départementale complète.

| Données | Lien officiel | Choix à faire |
|---|---|---|
| BD TOPO — routes, bâti, rail, hydrographie | [Téléchargement BD TOPO](https://geoservices.ign.fr/bdtopo) | Départements 14/27/50/61/76 ; noter l'édition et la projection |
| BD Forêt V2 | [Téléchargement BD Forêt](https://geoservices.ign.fr/bdforet) | Les cinq départements ; dates de photo-interprétation distinctes |
| BD Haie | [Données BD Haie](https://geoservices.ign.fr/bdhaie) | Identifier lignes ou emprises et la version exacte ; ne pas assimiler BDTOPO_V3:haie à toutes les versions BD Haie |
| Occupation du sol OCS GE | [Téléchargement OCS GE](https://geoservices.ign.fr/ocsge) | Millésime et couverture départementale, champs CS/US |
| RPG / prairies / surfaces non agricoles | [Fiche RPG](https://www.data.gouv.fr/datasets/rpg) | Prendre des données anonymisées et un millésime explicite |
| Relief RGE ALTI | [Téléchargement RGE ALTI](https://geoservices.ign.fr/rgealti) | Résolution 5 m ou 1 m selon besoin ; volumes importants |
| Hauteur de végétation MNH LiDAR HD | [Fiche MNH](https://www.data.gouv.fr/datasets/mnh-lidar-hd) | Dalles réellement disponibles ; utiliser le tableau de couverture D35 déjà reçu |
| Nuages de points LiDAR HD | [Catalogue des nuages LiDAR](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_NUAGES-DE-POINTS-LIDAR-HD) | Choisir les dalles et dates ; ne pas prendre toute la France |
| Orthophotos | [BD ORTHO](https://geoservices.ign.fr/bdortho), [photos anciennes](https://remonterletemps.ign.fr) | Dates et dalles normandes ; images de contexte, pas des lignes de haies |
| Fond administratif | [ADMIN EXPRESS](https://geoservices.ign.fr/adminexpress) | Région et départements ; contour régional 2026 déjà reçu par WFS |
| Parcellaire | [Cadastre ouvert](https://cadastre.data.gouv.fr) | Départements et millésime ; aucune information de propriétaire à partager |

Ne pas placer un fichier de plus de 100 Mo dans Git classique. Préférer une livraison associée au dépôt pour les gros paquets ; les pages WMS/WMTS sont des services de visualisation, pas des fichiers analytiques.

## Archives DREAL actuellement en erreur 503

Les URL exactes et fiches de licence se trouvent dans [acquisitions.json](acquisitions.json). Les liens ci-dessous permettent de relancer depuis un navigateur ; ils peuvent rester indisponibles tant que le service est en panne.

| Jeu | Fiche officielle |
|---|---|
| Zones humides régionales | [D05](https://www.data.gouv.fr/datasets/zones-humides-normandie) |
| Grain bocager Calvados | [D06-14](https://www.data.gouv.fr/datasets/grain-bocager-5m-4-classes-2020-calvados-normandie) |
| Grain bocager Manche | [D06-50](https://www.data.gouv.fr/datasets/grain-bocager-5m-4-classes-2022-manche-normandie) |
| Grain bocager Orne | [D06-61](https://www.data.gouv.fr/datasets/grain-bocager-5m-4-classes-2023-orne-normandie) |
| Densité régionale de haies | [D09](https://www.data.gouv.fr/datasets/densite-des-haies-de-normandie-bd-haie-normandie) |
| Habitats Natura 2000 occidentaux | [D20](https://www.data.gouv.fr/datasets/carte-de-synthese-des-habitats-dans-les-sites-natura-2000-de-normandie-occidentale-14-50-61-version-20260325) |
| Périmètres Natura 2000 | [D22](https://www.data.gouv.fr/datasets/natura-2000-directive-habitats-zsc-sic-psic-normandie) |
| Réservoirs SRCE | [D24](https://www.data.gouv.fr/datasets/srce-reservoirs-de-biodiversite-normandie) |
| Corridors SRCE Basse-Normandie | [D25-BN](https://www.data.gouv.fr/datasets/srce-corridors-basse-normandie) |
| Corridors SRCE Haute-Normandie | [D25-HN](https://www.data.gouv.fr/datasets/srce-corridors-haute-normandie) |
| Cours d'eau SRCE | [D25-eau](https://www.data.gouv.fr/datasets/srce-cours-deau-basse-normandie) |
| Ramsar | [D30](https://www.data.gouv.fr/datasets/zones-ramsar-normandie) |
| Prédisposition zones humides Seine-Maritime | [D32](https://www.data.gouv.fr/datasets/milieux-predisposes-a-la-presence-de-zones-humides-en-seine-maritime-normandie) |
| Parcs éoliens normands | [D44](https://www.data.gouv.fr/datasets/les-parcs-eoliens-terrestres-representes-par-des-surfaces-normandie-1) |

## Occupation du sol et accès particuliers

- MOS complet [Calvados](https://www.datanormandie.fr/visualisation/information/?id=52145115-256b-4673-b82d-c24ef3117516), [Manche](https://www.datanormandie.fr/visualisation/information/?id=14752e0a-7c69-4748-8ed1-098b0906b267), [Orne](https://www.datanormandie.fr/visualisation/information/?id=b362594f-cd73-486d-96e5-1c77a88f3c7d). Les trois licences LO2 sont confirmées ; couches WFS identifiées. Sélectionner toutes les catégories, pas seulement une version « routes fusionnées ».
- [ODIN — accès Synthèse](https://odin.anbdd.fr) : connexion personnelle éventuellement nécessaire ; contrôler licence par jeu, précision et sensibilité. Aucun nom d'observateur à publier. Ne pas confondre atlas maillé et export détaillé.
- [Observations INPN/OpenObs](https://openobs.mnhn.fr) et [GBIF](https://www.gbif.org) : licences et sensibilité à vérifier par jeu ; aucune collecte d'occurrences sensibles publiée automatiquement.
- [Catalogue ONF](https://www.onf.fr) : la liste D40 n'identifie pas encore de fichier précis ; ce lien n'est pas un téléchargement validé.
- Trame noire, documents de planification, certaines séries historiques d'occupation du sol : les fiches consultées ne nomment pas toutes une licence. Consulter [catalogue.json](catalogue.json) et [les fiches](fiches/) ; attendre une licence explicite avant usage/partage.

## Logiciels, si « installer » désigne aussi les outils

- [QGIS, version stable LTR](https://qgis.org/download/) : utile pour ouvrir les couches et les vérifier visuellement.
- [Python pour Windows](https://www.python.org/downloads/windows/) : pour lancer la préparation hors de Codex ; l'alias Windows `python` actuel est inaccessible. Dans QGIS, un environnement Python séparé est déjà fourni pour ses propres outils.
- [Git pour Windows](https://git-scm.com/downloads/win) est déjà disponible ici : pas besoin de le réinstaller pour ce travail.

Ne pas réinstaller toute une suite géographique pour télécharger un ZIP. Les scripts de collecte simple utilisent la bibliothèque standard ; la sélection WFS utilise Shapely. Les dépendances du socle pilote restent celles de `requirements.txt` à la racine.
