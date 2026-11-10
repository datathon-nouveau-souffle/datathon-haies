# Rapport de recette — étape 18

Claude (pour Marius), 9 novembre 2026. Branche `etape-18-recette-livraison` depuis main `cbc0b0f` (#38). Tableau par fonctionnalité : [COUVERTURE_ETAPE18.md](COUVERTURE_ETAPE18.md). Aucun déploiement.

## Verdict

Les 19 fonctionnalités retenues passent la recette sur le paquet réel, sur bureau, sur mobile et au clavier, une fois corrigés les **cinq défauts constatés** ci-dessous. Chaque critère a une preuve exécutée ou une limite écrite. Le résultat reste un **diagnostic structurel exploratoire** : classement sensible aux raccords, candidats à examiner, scénarios isolés.

## Environnement

macOS arm64 (poste de Marius), Node 24.16.0 / npm 11.13.0 via nvm (`.nvmrc`), Playwright 1.65.0 avec Chromium headless shell 1254 (installé par `npm run browsers:install`), Python 3.9.6 avec GeoPandas 1.0.1, Shapely 2.0.7, NetworkX 3.2.1 et pyogrio 0.11.1. Dépôt cloné à part : la copie locale sans `.git` de Marius n’a pas été modifiée.

## Contrôles obligatoires (commit `aba7386`, depuis `npm ci`)

| Commande | Résultat |
|---|---|
| `npm ci` ; `npm run build` | OK ; données 21 297 Ko → 1 365 Ko gzip ; coquille 42,2 Ko gzip ; adaptateur Leaflet 46,3 Ko gzip |
| `npm test` | 200 réussis + 1 ignoré (201) |
| `HAIES_PAQUET_REEL=$PWD/data npm test` | 201 réussis |
| `npm run test:smoke` | 105 réussis + 5 ignorés (3 existants, 2 nouveaux sans objet sur mobile) |
| `python3 docs/mvp/verifier_preparation.py` | 19 fonctions, 18 étapes, 70 répertoires, documents aux liens valides |
| `git diff --check` | propre |
| Python `unittest` (venv du socle) | C1 6, priorité 5, L2 22, sensibilité 6, secteurs 3, mailles 2, téléchargement 1 ; historique : aucun test présent |

Avant correction, le même poste donnait 88 réussis et 1 échec sur Chromium : le scénario réel n’était pas cadré sur bureau, avec un échec reproductible 4 fois sur 5.

## Défauts constatés et corrigés

1. **Reconstruction impossible** : `03_scripts/telecharger.py --source/--verification` plantait sur les entrées du registre situées hors `02_donnees/brut` (release D46, contrôle C1). Ces entrées sont maintenant ignorées avec un message, et un test hors réseau a été ajouté.
2. **Cadrage perdu (F01/F13)** : Leaflet 1.9 ignore un `fitBounds` demandé pendant une animation de zoom, et le scénario choisi avant le chargement différé de la carte n’était pas appliqué. Corrections : cadrage initial sans animation, cadrages reportés à la fin de l’animation, scénario actif réappliqué. Deux tests de régression échouent sans le correctif (3 fois sur 3).
3. **Affirmation périmée (F09/F10/F21)** : « sensibilité (D03) pas encore évaluée », alors que C1 livre un classement sensible. La réserve est désormais déduite du fichier chargé (sensible, stable, non chargé ou absent) et la ligne de données correspondante est citée.
4. **Coquille (F12)** : « 165 cass indéterminés ».
5. **Hors ligne (F24)** : après la préparation de la copie, le rechargement voulu refermait le panneau et le focus tombait sur `body`. Le panneau se rouvre désormais et rend le focus à son titre. Trois tests existants ont été alignés.

Tous les consommateurs touchés ont été rejoués : la suite complète ci-dessus, hors ligne 14 sur 14, recette réelle 10 sur 10.

## Recette sur données réelles

- **Exports** (sélection de 2 haies et du scénario `…1947:11982`) : le JSON, le CSV rouvert et l’impression ont les mêmes identifiants que l’écran. Les longueurs sont exactes, `dpc` vaut null partout (« non calculé » en CSV), le zéro calculé reste distinct, et paires, rangs et pourcentages sont égaux à `priorites.json`. Le scénario passe de 2 719 à 2 739 paires, avec la métrique `paires_bois_reliees_v1`. Le tracé historique est exporté à part et n’apparaît pas dans le catalogue 2016. Aucun gain n’est sommé et la limite est écrite dans l’export.
- **Retour à la référence et remise à zéro** : la liaison est retirée de la carte, la sélection personnelle reste intacte.
- **Millésime** : en 1947, la fiche 2016 se referme et 20 553 objets sont affichés sans score 2016 ; le scénario incompatible est annulé. Au retour en 2016, la sélection est retrouvée, y compris après rechargement.
- **Clavier seul** : recherche par ID exact, fiche, fermeture, panneau scénarios (atteint avec Maj+Tab), choix d’un scénario par frappe, bascule à l’espace ; le focus reste visible. Sur macOS, les flèches ouvrent le menu natif du sélecteur.
- **Données absentes** : avec `candidats.json` coupé, `restaurations.json` tronqué et `sensibilite.json` coupé, chaque panneau affiche un message explicite. Carte, liste et fiche restent utilisables, aucun chiffre de remplacement n’apparaît et aucune erreur JS n’est levée.
- **Bilans** : 6 224 candidats (5 610 de 1947, 614 de 2010), 165 indéterminés, 28 525 maintenus ; groupes de tête 56/50/50/50/76 ; « Classement sensible aux raccords ».
- **Captures relues** (bureau 1440×900 et Pixel 7) : fiche, scénario (panneau et carte), sensibilité, candidats. La liaison restaurée se distingue surtout par son épaisseur (trait plein, même teinte que les haies). La légende sur la carte l’explique ; c’est une piste de lisibilité, pas une erreur.

## Coupure réseau réelle

- **Parcours automatisé** (H, bureau et mobile) : préparation, contexte Chromium passé hors ligne, rechargement, haie de rang 1, scénario C1 basculé puis ajouté, export JSON vérifié, retour à la référence, remise à zéro, rechargement. Aucune requête en échec.
- **Paquet final** : `haies-local-*.zip` extrait dans un dossier vierge et lancé par `python3 demarrer.py` (Python système, environnement vide, sans npm). Mesures : ouverture 383 ms, préparation 730 ms, rechargement hors ligne 357 ms ; exports JSON, CSV et HTML ; **0 requête hors 127.0.0.1**.

## Reconstruction indépendante

Elle part de l’archive H11 publique et suit GUIDE_SOCLE, dans un worktree jetable.
- `telecharger.py` en mode strict refuse l’archive, car son XML général a changé. Avec `--actualiser`, 42 des 43 fichiers sont identiques à l’octet au cliché du 7 novembre ; seul ce XML diffère. `preparer_socle.py` redonne exactement `audit_H11.json` et `dictionnaire_H11.json`.
- Deux exécutions de `04_pipeline/c1/produire.py` produisent `candidats`, `restaurations`, `sensibilite` et l’audit CSV identiques à l’octet entre elles. Par rapport aux produits livrés par Rayan, `sensibilite` est identique à l’octet. Pour `candidats` et `restaurations`, seules les empreintes des GeoPackages intermédiaires (horodatés) et l’empreinte de paramètres qui en dérive changent ; toutes les valeurs sont identiques.
- L’application reconstruite depuis ces produits régénérés, dans un worktree propre (`npm ci`, build, tests avec le paquet réel), passe 201 tests, et son ZIP local a été produit.

## Livraison

- `06_livrables/preparer_livraison.py` assemble : le ZIP local (site, données utilisées, lanceur, licence Leaflet), le code source par `git archive`, `DONNEES_UTILISEES.md` (tailles, SHA-256, producteurs), `LICENCES.md`, `LIRE_MOI.md` (lancement et reconstruction), ce rapport, la couverture et `SHA256SUMS.txt`.
- Le paquet n’est pas versionné : 5,2 Mo pour le ZIP local, conformément à la règle « demander avant de committer ».
- Copie hors ligne : 41 fichiers, 45,6 Mo décompressés.

## Limites et non exécuté

- Firefox, WebKit, lecteurs d’écran, Linux et Windows n’ont pas été testés. La coupure réseau passe par Chromium (`setOffline` et serveur local), pas par une coupure physique. Les mesures de temps sont ponctuelles, sur un seul poste.
- Ni terrain, ni foncier, ni coût, ni franchissement de routes ou de bâtiments, ni bénéfice biologique n’est évalué. 2016 n’est pas le terrain actuel. La distance de dispersion et le poids des bois ne sont ni décidés ni testés.
- **Licence du code non déclarée** : décision de l’équipe. Les données sont en Licence Ouverte 2.0.
- Aucune fusion ni aucun déploiement n’est réalisé par cette étape : la fusion finale est une action distincte (fiche 18).
