# Index des données — où trouver chaque base (08/11/2026)

Page d'entrée pour toute l'équipe : **une ligne par base**, avec ce que c'est, d'où elle vient, sa licence, sa date et **où se trouve le fichier**.
Détails techniques (comptages, contrôles, limites) : `06_registre_socle_recu.md`. Catalogue des jeux candidats : `05_registre_haies.md`. Liste complète des liens : `DATATHON_2026_LISTE_DONNEES_A_TELECHARGER.md`.

## Comment récupérer les données
- **Fichiers prêts à l'emploi** (GeoPackages découpés sur le pilote FR2502014 + ≈ 2 km, Lambert-93) : `02_donnees/preparees/`. Ouvrir dans QGIS par glisser-déposer.
- **Originaux** (ZIP et pages GeoJSON tels que téléchargés, jamais modifiés) : `02_donnees/brut/<dossier>/`.
- Si un fichier n'est pas sur GitHub (colonne « Sur GitHub ? »), le recréer en 3 commandes depuis la racine du dépôt (Python 3.9+, environ 1 Go d'espace) :
  ```sh
  python -m pip install -r requirements.txt
  python 03_scripts/telecharger.py      # télécharge, vérifie les empreintes SHA-256
  python 03_scripts/preparer_socle.py && python 03_scripts/harmoniser.py   # crée 02_donnees/preparees/
  ```
- Accès réseau nécessaire vers data.geopf.fr (IGN), atom.geo-ide.developpement-durable.gouv.fr (DREAL) et carto.datanormandie.fr. Ces sites sont bloqués depuis l'environnement cloud de Claude : le téléchargement se fait depuis un ordinateur de l'équipe.

## Socle du pilote (bases fournies ou citées par le datathon + compléments)

Licences : toutes **Licence Ouverte 2.0**, lues sur la fiche officielle (preuves dans `metadonnees/PROVENANCE.json`). Réutilisation libre en citant le producteur, le nom du jeu et la date de récupération.
« Catalogue datathon » = la base figure dans le document des organisateurs (`01_reglement_et_cadrage/Données Datathon Normandie 2026_VF.docx`).

| Base | Ce que c'est | Producteur | Catalogue datathon | Date des données | Original (`brut/`) | Fichier prêt (`preparees/`) | Sur GitHub ? |
|---|---|---|---|---|---|---|---|
| Haies et bois Natura 2000 sud Pays d'Auge (H11) | Haies et zones boisées en 1947, 2010, 2016 | DREAL Normandie | Oui | 1947 / 2010 / 2016 | `H11/`, `H11_archive/` | `H11_haies_{1947,2010,2016}.gpkg`, `H11_bois_{…}.gpkg` | à confirmer |
| Haies IGN (BD TOPO, flux `haie`) | Lignes de haies récentes | IGN | Oui (famille BD Haie) | extrait du 07/11/2026 (service vivant) | `IGN/haie/` | `IGN_haie.gpkg` | à confirmer |
| BD Forêt V2 | Boisements par type | IGN | Oui | 2007-2018 selon département | `IGN/formation_vegetale/` | `IGN_formation_vegetale.gpkg` | à confirmer |
| Routes | Tronçons de route (obstacles) | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/troncon_de_route/` | `IGN_troncon_de_route.gpkg` | à confirmer |
| Voies ferrées | Tronçons de voie ferrée | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/troncon_de_voie_ferree/` | `IGN_troncon_de_voie_ferree.gpkg` | à confirmer |
| Bâtiments | Emprise du bâti | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/batiment/` | `IGN_batiment.gpkg` | à confirmer |
| Cours d'eau | Tronçons hydrographiques | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/troncon_hydrographique/` | `IGN_troncon_hydrographique.gpkg` | à confirmer |
| Occupation du sol Orne (MOS) | Occupation du sol détaillée, dont vergers hautes tiges | EPF Normandie / Région | Oui | 2015-2016 | `MOS61/` | `MOS61.gpkg`, `MOS61_vergers_hautes_tiges.gpkg` | à confirmer |
| Limite Natura 2000 FR2502014 | Contour officiel du site pilote | DREAL Normandie | Non (complément) | selon arrêté | `natura/` | `site_FR2502014.gpkg` | à confirmer |
| Habitats Natura 2000 Normandie occidentale | Carte des habitats naturels | DREAL / CBN | Oui | version 2026-03-25 | `habitats/` | `habitats_emprise.gpkg` | à confirmer |
| Zones humides | Inventaires de zones humides | DREAL et partenaires | Non (complément) | variable | `humides/` (ZIP ≈ 119 Mo, **trop gros pour GitHub**) | `humides_emprise.gpkg` | à confirmer |
| Grain bocager Orne | Densité du maillage bocager, 4 classes | DREAL / méthode INRAE | Non (complément) | 2023 | `grain/` | `grain_emprise.gpkg` | à confirmer |
| Corridors SRCE (trame verte et bleue) | Corridors écologiques régionaux | DREAL | Oui (famille TVB) | SRCE Basse-Normandie | `tvb2/` | `tvb2_emprise.gpkg` | à confirmer |

## Bases du catalogue datathon pas encore téléchargées

| Base | Pourquoi pas encore | Statut licence |
|---|---|---|
| ODIN (observations naturalistes) | Export réservé aux comptes professionnels (authentification) | non vérifiée |
| RPG (parcelles agricoles) | Pas nécessaire au premier prototype ; à ajouter si besoin de cultures récentes | fiche de famille consultée, licence à relire |
| Dynamique bocagère DREAL (indicateurs, cercles, évolution 1972-2006) | À télécharger si on veut le contexte régional | LO 2.0 lue pour 3 fiches sur 5 (`05_registre_haies.md`, H12) |
| Unités et limites paysagères, CCF, friches, observatoires photo | Hors besoin du projet haies à ce stade | non lue |
| Corine Land Cover, Naïades, Atmo, Phytatmo, mares (PRAM), Faune-Normandie | Hors besoin du projet haies à ce stade | non lue |

## Liens directs des archives (téléchargeables dans un navigateur)
Les 6 archives DREAL du socle sont des ZIP uniques (URL exactes et empreintes dans `registre_telechargements.json`) : H11 3,4 Mo, natura 3,3 Mo, grain 18,3 Mo, tvb2 19,8 Mo, habitats 46,0 Mo, humides 118,5 Mo. Liens cliquables : `/mnt/project-files/donnees/PLAN_B_liens_directs.md` (dossier du projet) ou le JSON ci-dessus. Les couches IGN et MOS61 sont des services WFS paginés : passer par `03_scripts/telecharger.py`.

## Fichiers de plus de 100 Mo (refusés par GitHub)
Reco : ne pas versionner l'archive régionale (`humides/source.zip`, 118,5 Mo) ; versionner seulement l'extrait découpé sur le pilote (`preparees/humides_emprise.gpkg`) si son poids mesuré le permet. Si l'équipe veut quand même partager l'original : le joindre à une **Release GitHub** (jusqu'à 2 Go par fichier, glisser-déposer dans le navigateur), plutôt que Git LFS (quota gratuit de 1 Go).

Tenir cet index à jour à chaque nouvelle base : une ligne ici, une ligne au journal.
