# Index des données — où trouver chaque base (mis à jour le 08/11/2026, 14 h)

Page d'entrée pour toute l'équipe : **une ligne par base**, avec ce que c'est, d'où elle vient, sa licence, sa date et **où se trouve le fichier**.
Détails techniques (comptages, contrôles, limites) : `06_registre_socle_recu.md`. Catalogue des jeux candidats : `05_registre_haies.md`. Liste complète des liens : `DATATHON_2026_LISTE_DONNEES_A_TELECHARGER.md`.

## Où sont les fichiers (le plus simple)
Les données sont sur GitHub dans des **Releases** (onglet « Releases » à droite de la page du dépôt) : ce sont des ZIP téléchargeables en un clic, sans passer par Git. Les fichiers > 100 Mo y sont autorisés (jusqu'à 2 Go).

| Release | Publiée par | Contenu | Poids |
|---|---|---|---|
| [socle-brut-2026-11-07](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/socle-brut-2026-11-07) | Rayan | `SOCLE_BRUT_2026-11-07.zip` : tout le socle du pilote ci-dessous (`02_donnees/brut/`, scripts, manifeste), y compris les zones humides | 242 Mo |
| [donnees-regionales-2026-11-08](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/donnees-regionales-2026-11-08) | Yann | 24 ZIP **toute la Normandie** : haies IGN (D02), routes, rail, cours d'eau (D03), BD Forêt (D04), MOS 14/50/61 (D07), linéaires de haies DRAAF 2016 et 2022 par département (D10), RPG 2024 et prairies (D18), ZNIEFF 1 et 2 (D23), communes et départements (D46) | 2,66 Go au total |

Sources, licences et empreintes de la Release régionale : `02_donnees/collecte_regionale/` (PR n°5, pas encore fusionnée). Après extraction du socle : `python 03_scripts/telecharger.py --verification` contrôle les fichiers.

## Recréer les données soi-même (si besoin)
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
| Haies et bois Natura 2000 sud Pays d'Auge (H11) | Haies et zones boisées en 1947, 2010, 2016 | DREAL Normandie | Oui | 1947 / 2010 / 2016 | `H11/`, `H11_archive/` | `H11_haies_{1947,2010,2016}.gpkg`, `H11_bois_{…}.gpkg` | Oui (Release socle) |
| Haies IGN (BD TOPO, flux `haie`) | Lignes de haies récentes | IGN | Oui (famille BD Haie) | extrait du 07/11/2026 (service vivant) | `IGN/haie/` | `IGN_haie.gpkg` | Oui (Release socle) |
| BD Forêt V2 | Boisements par type | IGN | Oui | 2007-2018 selon département | `IGN/formation_vegetale/` | `IGN_formation_vegetale.gpkg` | Oui (Release socle) |
| Routes | Tronçons de route (obstacles) | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/troncon_de_route/` | `IGN_troncon_de_route.gpkg` | Oui (Release socle) |
| Voies ferrées | Tronçons de voie ferrée | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/troncon_de_voie_ferree/` | `IGN_troncon_de_voie_ferree.gpkg` | Oui (Release socle) |
| Bâtiments | Emprise du bâti | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/batiment/` | `IGN_batiment.gpkg` | Oui (Release socle) |
| Cours d'eau | Tronçons hydrographiques | IGN | Non (complément) | extrait du 07/11/2026 | `IGN/troncon_hydrographique/` | `IGN_troncon_hydrographique.gpkg` | Oui (Release socle) |
| Occupation du sol Orne (MOS) | Occupation du sol détaillée, dont vergers hautes tiges | EPF Normandie / Région | Oui | 2015-2016 | `MOS61/` | `MOS61.gpkg`, `MOS61_vergers_hautes_tiges.gpkg` | Oui (Release socle) |
| Limite Natura 2000 FR2502014 | Contour officiel du site pilote | DREAL Normandie | Non (complément) | selon arrêté | `natura/` | `site_FR2502014.gpkg` | Oui (Release socle) |
| Habitats Natura 2000 Normandie occidentale | Carte des habitats naturels | DREAL / CBN | Oui | version 2026-03-25 | `habitats/` | `habitats_emprise.gpkg` | Oui (Release socle) |
| Zones humides | Inventaires de zones humides | DREAL et partenaires | Non (complément) | variable | `humides/` (ZIP ≈ 119 Mo, dans la Release du socle) | `humides_emprise.gpkg` | Oui (Release socle) |
| Grain bocager Orne | Densité du maillage bocager, 4 classes | DREAL / méthode INRAE | Non (complément) | 2023 | `grain/` | `grain_emprise.gpkg` | Oui (Release socle) |
| Corridors SRCE (trame verte et bleue) | Corridors écologiques régionaux | DREAL | Oui (famille TVB) | SRCE Basse-Normandie | `tvb2/` | `tvb2_emprise.gpkg` | Oui (Release socle) |

## Bases du catalogue datathon pas encore téléchargées (RPG 2024 : désormais dans la Release régionale de Yann)

| Base | Pourquoi pas encore | Statut licence |
|---|---|---|
| ODIN (observations naturalistes) | Export réservé aux comptes professionnels (authentification) | non vérifiée |
| Dynamique bocagère DREAL (indicateurs, cercles, évolution 1972-2006) | À télécharger si on veut le contexte régional | LO 2.0 lue pour 3 fiches sur 5 (`05_registre_haies.md`, H12) |
| Unités et limites paysagères, CCF, friches, observatoires photo | Hors besoin du projet haies à ce stade | non lue |
| Corine Land Cover, Naïades, Atmo, Phytatmo, mares (PRAM), Faune-Normandie | Hors besoin du projet haies à ce stade | non lue |

## Liens directs des archives (téléchargeables dans un navigateur)
Les 6 archives DREAL du socle sont des ZIP uniques (URL exactes et empreintes dans `registre_telechargements.json`) : H11 3,4 Mo, natura 3,3 Mo, grain 18,3 Mo, tvb2 19,8 Mo, habitats 46,0 Mo, humides 118,5 Mo. Liens cliquables : `/mnt/project-files/donnees/PLAN_B_liens_directs.md` (dossier du projet) ou le JSON ci-dessus. Les couches IGN et MOS61 sont des services WFS paginés : passer par `03_scripts/telecharger.py`.

## Fichiers de plus de 100 Mo
GitHub refuse les fichiers > 100 Mo dans le code, mais les accepte dans une Release (jusqu'à 2 Go par fichier) : c'est la solution retenue par l'équipe (Releases ci-dessus). Ne pas committer de gros fichiers dans `02_donnees/brut/`.

Tenir cet index à jour à chaque nouvelle base : une ligne ici, une ligne au journal.
