# Datathon 2026 — Tuto : trouver et télécharger des données open data

Écrit le 07/11/2026. Complète `05_registre_haies.md` et `03_catalogue_donnees.xlsx`. Aucune piste de projet ici : c'est de la méthode d'accès.
Tags : **Testé** = vu fonctionner pendant cette session ; **Non testé** = tiré des docs du projet ou de ma connaissance, à confirmer chez toi.

## 0. Limite à connaître
- Claude ne peut rien télécharger depuis ces portails (le shell de ton Mac passe par le même proxy filtré : 403, **testé** le 07/11). **Tu lances les commandes chez toi** ; ensuite Claude ouvre les fichiers déposés dans `02_donnees/brut/`.
- Les scripts fournis ont été **testés contre un faux serveur local** (téléchargement, retries, licence manquante ignorée, registre). Ils n'ont **pas** été testés contre les vrais portails.
- Échéance : jeu. 12/11 12h, soit 5 jours, le 11/11 est férié. « Télécharger un maximum » est un piège : viser **l'inventaire large (métadonnées), puis les fichiers utiles seulement**.

## 1. La méthode en 4 étapes
1. **Chercher** (sans rien télécharger) : `chercher.py` ou la recherche du portail.
2. **Vérifier** licence + données personnelles sur la fiche (§4 et §5).
3. **Télécharger** avec `telecharger.py` : un dossier par jeu, fichier d'origine intact.
4. **Enregistrer** : le script écrit le registre ; tu remplis `champs_conserves` après ouverture.

## 2. Où chercher (liste officielle du doc « Données » + 2 ajouts du journal)
| Source | Ce qu'on y trouve | Accès / téléchargement | Où lire la licence |
|---|---|---|---|
| **DataNormandie** (datanormandie.fr) | Haies, OSCOM (sols), friches EPFN, MOS, CCF, unités paysagères, COP | Fiche → ressources ; **WFS** `https://carto.datanormandie.fr/geoserver/wfs` (105 couches, testé) ; 2 691 fiches dont beaucoup de PDF ; **API 2.0** (licence, RGPD déclaré, emprise, dates : testée sur vos JSON du 07/11) et API 1.0 (URLs des fichiers : l'API 2.0 n'en donne pas) | **API 2.0** : `license_id` (`licence-ouverte-v2-etalab`), affiché par `chercher.py` ; sinon la fiche |
| **data.gouv.fr** | Reprend beaucoup de jeux DREAL/IGN/PNR ; BD Haie, BNV-D (pesticides), etc. | API `https://www.data.gouv.fr/api/1/datasets/?q=<mot>` (testée) ; champ `license` dans la réponse | API : `license` (`lov2` = Licence Ouverte 2.0) |
| **DREAL / geo-ide** (Atom + WFS) | Haies DREAL, grain bocager, Natura 2000, zonages | Liens « Atom » des fiches = archive Shapefile | Fiche (parfois absente : cf. « Haies financées ») |
| **IGN** : cartes.gouv.fr, Géoplateforme `https://data.geopf.fr/wfs/ows` | RPG, BD Forêt, cours d'eau/bandes tampons, occupation du sol, BD ORTHO Historique | WFS (QGIS/GeoPandas) ou téléchargement | Fiche (BD ORTHO Historique : LO 2.0, lu 07/11) |
| **INPN / OFB / DREAL cartes** | Habitats Natura 2000, réserves, ZNIEFF | Téléchargement par site | Fiche |
| **Eau** : Agence de l'Eau Seine-Normandie, Naïades | Qualité des eaux de surface | Portail ; l'API Hub'Eau donne accès aux données Naïades (**Non testé**) | Fiche |
| **Air** : Atmo Normandie, Phytatmo | Pesticides dans l'air depuis 2002 | Portail | Fiche |
| **Agri/Urbanisme** : Agreste, GPU, SIRE (IFCE) | Statistiques agricoles, PLU, équidés | Portails | Fiche (SIRE : risque personnel, §5) |
| **Naturalistes** : ODIN, Lobelia (CBN), Faune-Normandie, Sentinelles de la Nature, GBIF | Observations d'espèces | Souvent **compte/conditions** ; GBIF a une API ouverte | **À vérifier jeu par jeu ; `recordedBy` = nom de personne** |
| **Corine Land Cover** | Occupation du sol UE | Téléchargement | Fiche |

## 3. Trois façons de télécharger
### A. À la main (1-2 fichiers)
Fiche du jeu → section « Ressources » → clic droit sur le lien → copier l'adresse → la coller dans `sources.csv` (colonne `url`).

### B. Script (recommandé, reproductible : le règlement exige de remettre les données ou de quoi les retrouver)
Prérequis : Python 3.8+ (rien à installer). Depuis le dossier Datathon, avec `chercher.py`, `telecharger.py` et `sources.csv` placés dans `02_donnees/` :
```bash
# 1) chercher sans rien télécharger (licence data.gouv affichée, OK / VERIFIER)
python3 02_donnees/chercher.py haie bocage --n 20
python3 02_donnees/chercher.py "occupation du sol" friche

# 1bis) fiche détaillée d'un jeu DataNormandie (licence, emprise, dates, filiation)
python3 02_donnees/chercher.py --fiche 619272bc-462b-4f91-a271-33851cd6ceba

# 2) lister les couches WFS DataNormandie
python3 02_donnees/chercher.py --wfs haie

# 3) télécharger ce qui est dans sources.csv (ignore toute ligne sans licence)
python3 02_donnees/telecharger.py 02_donnees/sources.csv
python3 02_donnees/telecharger.py 02_donnees/sources.csv --only H1 H7
```
Résultat : `02_donnees/brut/<id>/<fichier>` + `02_donnees/registre_telechargements.csv` (producteur, URL, licence, date, taille, sha256).

### C. WFS (couches sans fichier, ex. haies linéaires par département)
URL de téléchargement à mettre dans `sources.csv` (avec `fichier` = `calvados_2022.geojson`) :
```
https://carto.datanormandie.fr/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=<NOM_COUCHE>&outputFormat=application/json&srsName=EPSG:4326
```
- `<NOM_COUCHE>` : prendre le nom exact via `chercher.py --wfs` (le registre note `HAIE:l_haie_lineaire_014_2022`, **nom non testé**).
- Couche lourde (1/5000) : ajouter `&count=1000` pour un premier essai, puis ouvrir dans **QGIS** (Couche > Ajouter une couche WFS) ou `geopandas.read_file(url)`.
- Le format JSON/GeoJSON est plus gros que le Shapefile ou le GeoPackage : à noter pour la sobriété.

## 4. Vérifier la licence (obligatoire avant tout usage)
- data.gouv : champ `license`. Acceptés pour redistribuer : `lov2` (Licence Ouverte 2.0), `fr-lo` (1.0), ODbL, CC-BY, CC0. `notspecified` ou autre = **VERIFIER**.
- DataNormandie : `chercher.py` affiche `license_id` (API 2.0). Si vide ou `VERIFIER` : ouvrir la fiche `https://www.datanormandie.fr/visualisation/information/?id=<datasetid>`, lire « Licence ». Si rien : ne pas utiliser, demander au producteur. Ne pas se fier au champ `isopen` (il vaut `false` même pour des jeux en Licence Ouverte).
- **Contradictions déjà connues** : « Haies financées » (LO 2.0 sur data.gouv, aucune sur DataNormandie), « Haies instruction réglementaire » (aucune). Ne pas les utiliser avant d'avoir tranché.
- Copier la licence **telle que lue** dans `sources.csv`, avec la date de lecture. Le script refuse une ligne sans licence.
- Une licence non commerciale (CC BY-NC) pose problème pour des solutions « libres de droit » (règlement §7) : à signaler aux organisateurs.

## 5. Vérifier l'absence de données personnelles (règlement §9)
Le champ `data_rgpd` de la fiche est une **déclaration du producteur** (`false` sur tous les jeux lus le 07/11), pas une vérification. Ouvrir le fichier et lister les colonnes **avant** de le garder. Chercher : noms/prénoms, observateur (`recordedBy`, `observateur`), exploitant, propriétaire, identifiants parcellaires/exploitation, coordonnées exactes d'espèces sensibles.
- Risque connu : GBIF/ODIN/Faune-Normandie (observateurs), RPG et SIRE (exploitants, détenteurs).
- Réponse : supprimer la colonne ou agréger (commune, maille). Noter dans `champs_conserves` ce qui est gardé.
- Pas d'anonymisation « maison » : agréger.

## 6. Organiser le dossier
```
02_donnees/
  chercher.py  telecharger.py  sources.csv
  registre_telechargements.csv     # généré
  brut/<id>/<fichier>              # intact, ne jamais éditer
  propre/                          # fichiers nettoyés (GeoParquet, CSV compact)
```
Après ouverture d'un fichier, dire à Claude « j'ai déposé H1 » : il contrôle champs, valeurs manquantes, emprise, doublons, et met à jour le registre.

## 7. Sobriété (critère noté)
- Noter la **taille réelle** de chaque fichier (le registre le fait) : les fiches indiquent souvent « 0 Mo ».
- Préférer Shapefile ZIP / GeoPackage / Parquet à GeoJSON/JSON. Garder dans `propre/` seulement les colonnes utiles, en GeoParquet ou CSV compact.
- Un site statique avec données pré-agrégées pèse bien moins qu'un serveur : on chiffre à la fin.

## 8. Mots-clés de recherche neutres (reprennent les thèmes officiels, pas des angles)
biodiversité · habitats · espèces · Natura 2000 · ZNIEFF · trame verte et bleue · réservoirs de biodiversité · zones humides · mares · haies · bocage · forêt · littoral · estuaire · occupation du sol · OSCOM · MOS · consommation foncière · artificialisation · friches · RPG · pesticides · eau · qualité · air · urbanisme · PLU · mobilité

## 9. Ce qui reste à faire chez toi
1. Copier les 3 fichiers (`chercher.py`, `telecharger.py`, `sources.csv`) dans `02_donnees/`.
2. Lancer `chercher.py --wfs haie` : si ça répond, le réseau de ta machine est bon.
3. Lancer `telecharger.py` sur `sources.csv` (4 jeux haies avec licence déjà lue, **URLs non testées**).
4. Me dire ce qui a marché ou le message d'erreur exact.
