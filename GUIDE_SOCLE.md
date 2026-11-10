# Socle de données Haies — 7 novembre 2026

> Ce guide décrit le **socle reçu**, distinct du pipeline qui calcule le diagnostic. Pour reconstruire les produits du MVP publié, suivre le [guide de reproduction](GUIDE_PROJET.md#reproduire). Les consignes de remise initiales ci-dessous sont complétées par la [livraison finale](06_livrables/LIRE_MOI.md).

> Préparé par Rayan (PR n°1 sur `Yann-ensi/Datathon-2026`), intégré au dépôt de l'organisation le 08/11/2026. Base commune du projet : `00_PROJET_HAIES_reference.md` ; décisions : `DATATHON_2026_journal_decisions.md`.

Le socle permet d'ouvrir les couches du pilote FR2502014, de réaliser des croisements et de préparer un réseau de connectivité potentielle. **Il ne contient aucun classement écologique, profil d'espèce ou graphe validé.**

## Où commencer

1. Lire [le registre du socle reçu](02_donnees/06_registre_socle_recu.md) : sources, licences, périodes, usages et limites. Le catalogue des jeux candidats reste [05_registre_haies.md](02_donnees/05_registre_haies.md).
2. Ouvrir les GeoPackages de `02_donnees/preparees/` dans QGIS. Ils sont en Lambert-93 (EPSG:2154, mètres).
3. Consulter [la carte de contrôle](04_controles/carte_controle.png), [les résultats](04_controles/RESULTATS_CONTROLES.md) et [les effectifs](04_controles/SYNTHESE.md).
4. Avant un calcul, lire [le sens des champs](02_donnees/CHAMPS_UTILISATION.md) et [leur dictionnaire exhaustif](02_donnees/DICTIONNAIRE.md).

Les gros fichiers restent locaux. Le dépôt partage les scripts, manifestes, audits et cartes pour reconstituer les données.

> **Remise des livrables (règlement §4)** : le support remis doit contenir les codes sources **et les données utilisées**. Le jour de la remise, copier dans `06_livrables/` les extraits réellement utilisés par la démonstration (format compact, licence Ouverte 2.0 lue), pas seulement les scripts. Le poids total est à mesurer avant d'être annoncé (sobriété numérique). Les URL exactes, horodatages UTC et empreintes SHA-256 figurent dans `02_donnees/registre_telechargements.json`.

## Quels fichiers utiliser

| Besoin | Fichiers | Condition |
|---|---|---|
| Réseau historique | `H11_haies_2016.gpkg` + `H11_bois_2016.gpkg` ; paires 1947/2010 également disponibles | Filtrer Nature=haie pour les seules haies ; lire CR/ZB avec les bois. Ne pas considérer 2016 comme actuel. |
| Réseau IGN plus récent | `IGN_haie.gpkg` | Flux BDTOPO_V3:haie cité par la fiche BD Haie ; ne pas le renommer arbitrairement « BD Haie V2 ». Dates de base distinctes des observations. |
| Boisements, matrice paysagère | `IGN_formation_vegetale.gpkg`, `MOS61.gpkg` | MOS millésime déclaré 2016, toutes classes CS/US sur l'emprise ; BD Forêt V2 de période variable. |
| Vergers hautes tiges | `MOS61_vergers_hautes_tiges.gpkg` | Filtre exact du MOS sur libus_n6, 567 objets sur l'emprise. Aucune information sur âge, cavités ou qualité écologique. |
| Obstacles | `IGN_troncon_de_route.gpkg`, `IGN_troncon_de_voie_ferree.gpkg`, `IGN_batiment.gpkg` | Une intersection en plan ne prouve pas une coupure : vérifier ouvrages et positions verticales. |
| Eau et contexte | `IGN_troncon_hydrographique.gpkg`, `humides_emprise.gpkg` | Inventaires partiels et hétérogènes ; aucune résistance ou fonction hydrologique inventée. |
| Contexte bocager/TVB | `grain_emprise.gpkg`, `tvb2_emprise.gpkg` | Ne pas les compter deux fois avec les futurs indicateurs de réseau ; SRCE à échelle de planification. |
| Limite du pilote | `site_FR2502014.gpkg` | Limite officielle, pas un habitat homogène. |
| Habitats détaillés voisins | `habitats_emprise.gpkg` | **Seulement 0,0046 % de la surface du pilote couverte** : utile surtout au contexte voisin, pas à un inventaire complet du pilote. |

Les 43 fichiers H11 remis par l'utilisateur sont copiés sans modification dans `02_donnees/brut/H11/`, avec vérification d'identité dans `04_controles/verification_copies_H11.json`. Le téléchargement public vérifié restitue les mêmes 42 fichiers individuels ; son XML général a changé. Les originaux reçus sont conservés.

## Reproduire

Environnement effectivement exécuté : Python 3.9, dépendances fixées dans `requirements.txt`. Prévoir environ 1 Go de stockage de travail (taille exacte selon versions). Depuis la racine du dépôt :

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python 03_scripts/telecharger.py --actualiser
python 03_scripts/preparer_socle.py
python 03_scripts/harmoniser.py
python 03_scripts/documenter.py
python 03_scripts/controler_couverture.py
```

`telecharger.py` n'écrase pas les données déjà présentes : il vérifie leurs empreintes. Sans `--actualiser`, il exige des réponses identiques au cliché documenté. Avec cette option, il accepte un nouveau téléchargement et enregistre ses propres dates/empreintes ; **les contrôles doivent être relus**, car un WFS vivant peut évoluer. Un dossier partiel provoque un arrêt explicite. Pour refaire un cliché, utiliser un nouveau dossier de projet, sans écraser le précédent.

`python 03_scripts/telecharger.py --verification` vérifie les bruts hors réseau. `--source H11_archive` ou `--source IGN/haie` limite le téléchargement à une ressource. Les scripts `collecter.py`, `collecter_mos.py` et `complements.py` sont des raccourcis vers cette procédure, sans recherche par rang.

Le manifeste de référence décrit la session du 7 novembre. `documenter.py` le régénère à partir des manifestes réellement reçus : archiver une nouvelle version avec ses contrôles si les sources évoluent. La conservation des fichiers bruts est nécessaire pour reproduire strictement un ancien cliché ; une URL seule ne garantit pas une version passée.

## Emprise, transformations et contrôles

Rectangle d'acquisition : X 482988–519317 ; Y 6840414–6862776. Il inclut l'enveloppe H11 et environ 2 km de marge technique. **Cette marge n'est pas une distance de dispersion** ni une garantie d'absence d'effets de bord ; sa sensibilité devra être étudiée avec le modèle. La limite officielle mesure environ 32,09 ×18,35 km par son rectangle englobant.

Les WFS gardent les objets entiers intersectant le rectangle. Les compléments régionaux sont sélectionnés et découpés au rectangle. Les copies invalides sont réparées avec make_valid ; 245 objets MOS et 1 zone humide concernés. Une collection MOS contenait un résidu linéaire, écarté de la copie de surface et signalé. Les bruts restent intacts.

Les identifiants IGN utilisent cleabs lorsqu'il existe ; les autres identifiants assurent la traçabilité du cliché reçu. Ils ne prouvent pas la persistance d'une même haie entre années. Les six H11 ne comportent aucun doublon géométrique exact normalisé ; l'ancien signalement « approximatif » venait d'un arrondi et ne justifie aucune suppression. La topologie, les superpositions partielles et l'exactitude de terrain ne sont pas validées par ces contrôles.

La lecture régionale entière de l'archive habitats rencontre un attribut UTF-8 tronqué hors emprise. La sélection spatiale avant décodage permet de lire intégralement le secteur utile sans modifier les attributs locaux. La lecture des zones humides signale aussi une correction d'orientation d'anneaux par GDAL.

## Limites restantes

- ODIN : l'accès professionnel testé mène à l'authentification. Aucun export réalisé ; champs, observateurs, précision et licences par jeu restent à vérifier avec un compte. Aucun fichier naturaliste sensible collecté.
- Les haies IGN locales ont hauteur et largeur entièrement vides ; les dates d'apparition et de confirmation aussi. Leur mise à jour en base ne prouve pas l'état actuel du terrain.
- Pas d'inventaire exploitable des arbres âgés/têtards/cavités ou de la gestion des haies. Le MOS renseigne des vergers, sans leur qualité.
- Pour un classement : profil écologique, topologie, interprétation des dates H11, effets de bord et vérification de l'état actuel restent nécessaires. Les données permettent une démonstration structurelle ; elles ne mesurent pas l'impact biologique ni ne représentent toute la Normandie.
