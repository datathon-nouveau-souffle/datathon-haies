# Où mettre les données (07/11/2026)

```
02_donnees/
├── brut/                  originaux téléchargés, jamais modifiés (un dossier par jeu)
│   ├── D01_haies_N2000/   H11 : 6 shapefiles (1947, 2010, 2016) + XML + meta.json   → versionné (≈ 12 Mo, LO 2.0)
│   ├── D02_bd_haie_ign/   BD Haie IGN (WFS)          → non versionné
│   ├── D03_bd_topo/       BD TOPO : routes, bâti, eau → non versionné
│   ├── D04_bd_foret/      BD Forêt V2                 → non versionné
│   ├── D05_zones_humides/
│   ├── D06_grain_bocager/
│   ├── D07_occupation_sol/  occupation du sol 2015-2016 (Orne, Calvados)
│   └── _modele_meta.json  modèle à copier dans chaque dossier
├── processed/             extraits légers pour le site (GeoJSON de la zone pilote), versionnés
├── echantillons/          1 000 objets par jeu pour tester vite, versionnés
├── profil/                sorties du script de profilage (ignoré par git)
├── DATATHON_2026_LISTE_DONNEES_A_TELECHARGER.md   liens de tous les jeux (D01–D49)
├── 05_registre_haies.md, registre_telechargements.csv, sources.csv   registres
└── chercher.py, telecharger.py, profil_donnees.py   scripts
```

Les autres jeux de la liste (D08 à D49) : créer le dossier `brut/D<numéro>_<nom_court>/` au moment du téléchargement.

## Correspondance des identifiants
D01 = H11 (B01) · D02 = BD Haie IGN (B02) · D03 = BD TOPO (B04) · D04 = BD Forêt (B03) · D05 = zones humides (B10) · D06 = grain bocager (H4, B11) · D07 = occupation du sol (B05) · D08 = BD Haie couche nationale (H5) · D09 = densité DREAL (B12) · D10 = linéaire DRAAF (H3) · D11 = densité DRAAF (H1, H2) · D12 = BD Haie DREAL (H6, H7).

## Pour chaque jeu téléchargé
1. Créer/ouvrir son dossier dans `brut/`, y mettre les fichiers d'origine.
2. Copier `_modele_meta.json` en `meta.json`, le remplir. `licence_lue` passe à `true` seulement après lecture de la licence sur la fiche officielle.
3. Ajouter une ligne dans `registre_telechargements.csv` (ou lancer `telecharger.py`).
4. Lancer `python3 02_donnees/profil_donnees.py --racine 02_donnees` : fiche de contrôle dans `02_donnees/profil/`.
5. Versionner seulement : le `meta.json` et le registre. Un jeu lourd ne se committe pas (AGENTS.md : demander avant). Un petit jeu à licence lue se versionne en ajoutant une ligne `!02_donnees/brut/<dossier>/**` dans `.gitignore`.

Plafond GitHub : 100 Mo par fichier, 25 Mo par envoi via le navigateur.
