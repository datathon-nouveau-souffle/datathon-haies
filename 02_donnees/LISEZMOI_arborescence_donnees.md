# Où mettre les données (mis à jour le 08/11/2026)

Depuis le 08/11, l'arborescence de `brut/` suit le **socle de Rayan** : ses scripts (`03_scripts/`) téléchargent, vérifient (SHA-256) et préparent les données à ces emplacements. Mode d'emploi complet : `GUIDE_SOCLE.md` à la racine.

```
02_donnees/
├── brut/                          originaux, jamais modifiés, NON versionnés (sauf manifest.json / meta.json)
│   ├── H11/                       6 shapefiles 1947/2010/2016 + XML (43 fichiers)   ← D01
│   ├── H11_archive/               ZIP officiel + manifest.json
│   ├── IGN/<couche>/              pages WFS GeoJSON + manifest.json : haie, formation_vegetale,
│   │                              troncon_de_route, troncon_de_voie_ferree, batiment, troncon_hydrographique  ← D02, D03, D04
│   ├── MOS61/                     MOS Orne 2015-2016, pages WFS + manifest.json   ← D07
│   ├── natura/ habitats/ humides/ grain/ tvb2/   source.zip + manifest.json   ← D22, D20, D05, D06, D25
│   └── _modele_meta.json          modèle pour un NOUVEAU jeu hors socle
├── preparees/                     19 GeoPackages EPSG:2154 (généré, non versionné, ≈ 1 Go avec les bruts)
├── processed/, echantillons/      extraits légers versionnés pour le site et les tests rapides
├── profil/                        sorties de profil_donnees.py (non versionné)
├── metadonnees/                   PROVENANCE.json (licences lues, preuves) ; meta_H11.json (pour profil_donnees.py)
├── registre_telechargements.json  URL exactes, dates UTC, SHA-256, effectifs par page (entrée de 03_scripts/telecharger.py)
├── 05_registre_haies.md           catalogue des jeux haies candidats (H1–H16)
├── 06_registre_socle_recu.md      ce qui est reçu et contrôlé (socle du pilote)
├── DICTIONNAIRE.md, CHAMPS_UTILISATION.md   champs réellement présents et précautions de calcul
├── DATATHON_2026_LISTE_DONNEES_A_TELECHARGER.md   liens de tous les jeux (D01–D49)
└── chercher.py, telecharger.py, sources.csv, profil_donnees.py   outils d'exploration (nouveaux jeux)
```

## Deux outils de téléchargement, deux usages
- **Socle du pilote** : `python 03_scripts/telecharger.py` (Rayan). Testé sur les vrais portails le 07/11. Refuse d'écraser ; `--actualiser` pour un nouveau cliché (les WFS changent), `--verification` pour contrôler sans réseau.
- **Nouveau jeu hors socle** : `02_donnees/chercher.py` puis `02_donnees/telecharger.py sources.csv` (testés seulement contre un faux serveur local). Créer `brut/<id>_<nom_court>/`, y copier `_modele_meta.json` en `meta.json` (`licence_lue: true` seulement après lecture sur la fiche officielle), puis ajouter le jeu au registre.

## Profilage d'un jeu
Après téléchargement du socle, copier `metadonnees/meta_H11.json` en `brut/H11/meta.json` (après l'extraction, sinon `telecharger.py` saute l'extraction), puis `python3 02_donnees/profil_donnees.py --racine 02_donnees`.

## Ce qui se versionne
Scripts, manifestes, registres, contrôles et cartes. Pas les gros fichiers (AGENTS.md : demander avant). Exception prévue pour la remise : H11 (≈ 12 Mo, LO 2.0), ligne commentée dans `.gitignore`.

Plafond GitHub : 100 Mo par fichier, 25 Mo par envoi via le navigateur.
