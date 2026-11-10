# Haies du bocage — paquet de livraison

**Version finale disponible : [release du 10 novembre 2026](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/mvp-final-2026-11-10).** Décompresser le ZIP de livraison, puis le ZIP `haies-local-859c735c214d.zip` intérieur : `demarrer.py` est dans ce second dossier. La release est figée au commit90f2848 ; `{COMMIT}` ci-dessous est un champ rempli par l’assembleur pour les futures livraisons. Aucun remplacement de la release par ce nettoyage.

PR40/41 fusionnées, code MIT. Routes/hydrographie sont livrées comme repères visuels à la demande depuis PR41 ; les paragraphes d’audit relatifs à leur retrait de PR40 sont historiques.

Commit livré : `{COMMIT}`. Pilote Natura 2000 FR2502014 (H11, sud Pays d’Auge), état de référence 2016.

## Contenu

| Fichier | Rôle |
|---|---|
| `haies-local-*.zip` | Application consultable sans installation ni Internet : site statique, données utilisées, lanceur Python, licence MIT du code et licence Leaflet |
| `code-source-*.zip` | Dépôt complet au commit livré : application, pipeline de calcul, produits compacts C1, documentation, journal |
| `DONNEES_UTILISEES.md` | Fichiers de données de la démonstration, tailles, empreintes, producteurs et licences |
| `LICENCES.md` | Licences MIT du code, des données et des bibliothèques |
| `CORRECTIONS_AUDIT.md` | Clôture de l’audit, corrections et contrôles actuels |
| `UTILISATION_DONNEES.md`, `TRACEABILITE_DONNEES.csv` | Usage prouvé ou exclusion motivée des sources |
| `RECETTE_ETAPE18.md`, `COUVERTURE_ETAPE18.md` | Rapport de recette et couverture des 19 fonctionnalités |
| `MANIFESTES_DONNEES.json` | Empreintes distinctes des fichiers sources versionnés et des fichiers servis, commit et version du site |
| `LICENSE` | Licence MIT du code original du projet |
| `SHA256SUMS.txt` | Empreintes des fichiers ci-dessus |

## Lancer la démonstration (sans Internet)

1. Extraire entièrement `haies-local-*.zip` dans un dossier.
2. Dans ce dossier : `python3 demarrer.py` (Python 3.9 ou plus, aucune bibliothèque à installer).
3. Ouvrir http://127.0.0.1:8000/ . Ne pas ouvrir `site/index.html` directement en `file://`.
4. Facultatif : « Consulter hors connexion » → « Préparer ou mettre à jour la copie » ; la page se recharge puis reste consultable réseau coupé.

## Reconstruire depuis le code source

Application (macOS/Linux, Node 24.16 et npm 11.13, voir `.nvmrc`) :

```sh
cd 05_application
npm ci
npm run build                          # extrait les archives C1, vérifie types, construit dist/
npm test                               # tests unitaires et d’intégration
HAIES_PAQUET_REEL=$PWD/data npm test   # mêmes tests avec le paquet réel
npm run browsers:install && npm run test:smoke   # parcours Chromium bureau et mobile
npm run paquet:local                   # régénère haies-local-*.zip dans livraison/
```

Résultats C1 depuis l’archive publique H11 (Python 3.9, `requirements.txt` + NetworkX 3.2.1) :

```sh
python3 -m venv .venv && .venv/bin/pip install -r 04_pipeline/l2/requirements.txt
.venv/bin/python 03_scripts/telecharger.py --source H11_archive --actualiser
.venv/bin/python 03_scripts/preparer_socle.py
.venv/bin/python 04_pipeline/c1/produire.py --socle 02_donnees/preparees --sortie /chemin/neuf
.venv/bin/python 04_pipeline/c1/livrer.py --source /chemin/neuf --cible 05_application/data
```

`--actualiser` est nécessaire : le XML général de l’archive publique a changé depuis le cliché du 7 novembre 2026 ; les 42 autres fichiers sont identiques à l’octet. Les produits C1 régénérés ont les mêmes valeurs ; seules les empreintes des GeoPackages intermédiaires (horodatées) diffèrent dans leurs métadonnées.

## À dire en démonstration

- Diagnostic **structurel** du réseau cartographié en 2016 : ni état actuel du terrain, ni déplacement d’espèces, ni coût, foncier ou franchissement de routes/bâtiments.
- Classement **sensible aux raccords** (D03) : ne pas le présenter comme robuste.
- 6 224 tracés anciens « à examiner » : objets non regroupés entre années, pas 6 224 projets.
- 13 scénarios isolés de restauration : gains de 1 à 27 paires de bois, **jamais additionnés**.
- « non calculé » signifie absence de calcul ; « 0 (calculé) » est un résultat nul.

Aucun déploiement n’est réalisé par ce paquet.

## Contrôles de la livraison après audit

Assembler uniquement après commit, arbre propre, et reconstruction (`npm run paquet:local`). Le ZIP doit contenir un build du commit courant, un manifeste identique et des fichiers conformes à chaque taille/SHA ; licence MIT présente. Sinon l’assembleur refuse avant de créer le dossier de livraison. `site/build.json` et `offline-manifest.json` identifient le build. La copie web reste utilisable depuis une archive de code sans Git ; elle ne se prétend pas un build officiel identifié par Git.

Le tableau DONNEES_UTILISEES distingue archives versionnées et octets effectivement servis. La compaction JSON et l’arrondi d’affichage interdisent de promettre la même empreinte binaire. Routes/hydrographie ne sont pas livrées dans PR40 ; leur éventuel ajout fait l’objet d’une contribution séparée.

Le réseau de calcul couvre l’étude H11 entière, avec objets au-delà du site officiel. Les statistiques et l’historique descriptif sont découpés au périmètre officiel ; leurs totaux ne sont pas interchangeables. Aucun redécoupage du graphe n’a été décidé.

Les rapports de l’étape18 sont conservés comme preuves historiques de leur commit, pas comme unique attestation de la version corrigée. Lire CORRECTIONS_AUDIT.md pour les corrections actuelles et MANIFESTES_DONNEES.json pour les octets réellement livrés.
