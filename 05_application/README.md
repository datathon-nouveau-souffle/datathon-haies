# Application Haies — base technique

> **Statut de lecture — 10 novembre 2026.** Lecture actuelle : [guide développeur](../docs/DEVELOPPER.md) et [REPRISE](../docs/mvp/REPRISE.md). Les sections datées ci-dessous sont conservées comme comptes rendus successifs : leurs attentes de fusion ou de licence peuvent être désormais résolues. Release finale publiée au commit90f2848 ; PR40/41 fusionnées, code MIT.

Étapes 1 à 4 intégrées dans `main` (PR #21) ; étape 5 (pilote réel et sources) réalisée le 8 novembre 2026. Écran de démarrage ; application (`?paquet=<dossier>`) avec disposition finale, liste et filtres ; galerie des composants (`?composants`). Étape 4 : carte Leaflet, liste cliquable et fiche, même identifiant partout. Aucun calcul scientifique.

## Environnement reproductible

Exécuter les commandes dans `05_application/`. Node **24.16.0** (`.nvmrc`) et npm **11.13.0** sont les versions de référence utilisées sur macOS arm64. `package.json` accepte Node `>=24.16.0 <25` et npm `>=11.13.0 <12` (assoupli le 8 novembre : la valeur exacte bloquait `npm ci` sur les autres 24.x). `.npmrc` (`engine-strict`) refuse toute version hors de cette plage. Le lockfile fige toutes les dépendances. Aucun changement des environnements Python.

Dépendances directes exactes et transitives verrouillées par `package-lock.json` : TypeScript 7.0.2, Vite 8.3.6, Vitest 5.1.0, Playwright 1.65.0, jsdom 31.0.0, Leaflet **1.9.4**, types Leaflet 1.9.22 et Node 24.19.2. Pas de framework, police distante ou CDN. Leaflet est installé pour la carte future, mais pas chargé sur cet écran qui ne présente aucune carte.

Compatibilités vérifiées via les métadonnées npm (`npm view`) : Vite exige Node ^20.19 ou >=22.12 ; Vitest accepte Vite ^6.4/^7/^8 et Node ^22.12/^24/>=26 ; jsdom exige notamment Node ^24.15 ; Playwright exige Node >=20. Node 24.16.0 satisfait ces plages. Références : [Vite](https://vite.dev/guide/), [Vitest](https://vitest.dev/guide/). Les versions exactes du manifeste priment sur les guides en ligne évolutifs.

## Commandes exécutées avec succès

```sh
npm ci
npm run dev -- --port 5173
npm run typecheck
npm run build
npm test
npm run browsers:install
npm run test:smoke
```

- `npm ci` : installation depuis le lockfile, audit npm à 0 vulnérabilité signalée au moment du contrôle.
- Développement : ouverture réelle de `http://127.0.0.1:5173/` dans Chromium, titre et écran présents, aucune erreur JavaScript.
- Types : mode strict, source et configurations/tests inclus ; contrôle sans émission.
- Build : `dist/` statique avec chemins relatifs pour hébergement en sous-répertoire. `build` inclut le contrôle des types.
- Unités : **2 tests Vitest réussis**, remplacement de l’attente par un écran explicite sur l’absence de données et remontage sans doublon ni modification du voisinage.
- Navigateur : `browsers:install` installe le Chromium associé à la version Playwright verrouillée. `test:smoke` construit puis lance lui-même `npm run preview -- --port 4173` et l’arrête à la fin. **2 tests réussis**, Chromium ordinateur et Pixel 7 émulé : écran visible, CSS effectivement chargé, absence de débordement horizontal, d’erreur JavaScript/console/HTTP et de requête distante. Ne pas occuper le port 4173 : aucun serveur existant n’est réutilisé.

Installation initiale et téléchargement du navigateur nécessitent Internet. Sous Linux, les bibliothèques système Chromium peuvent être nécessaires ; cet environnement n’a pas été vérifié. `npm run test:watch` est disponible, mais non exécuté pendant cette livraison.

## Preuves et limites

Captures générées dans `test-results/*/demarrage.png`, inspectées sur ordinateur (1280 × 720) et mobile (393 × 851 pixels CSS). Pas d’action interactive sur cet écran : aucun parcours clavier métier à prétendre validé. Revue du HTML sémantique et des styles avec les [guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md) : pas d’écart applicable retenu sur ce périmètre minimal ; ce n’est pas une certification d’accessibilité.

Poids mesurés après build : HTML/CSS/JS **3 317 octets**, **1 744 octets gzip** (compression locale, pas mesure réseau). Total `dist/` **4 366 octets**, incluant les README des emplacements publics préparés. Leaflet, les données et les écrans futurs ne sont pas inclus dans cette mesure. Aucun benchmark métier, Firefox/WebKit, fonctionnement hors connexion F24 ou calcul écologique vérifié.

Les captures, dépendances et sorties sont ignorées par Git. `tokens.css` et l’arborescence préparée sont réutilisés sans réécriture ; les autres branches sont seulement relues (carte Axel avec CDN, contrats #14 et exports L2 #15), aucune fusion. Skills externes playwright/frontend-design/web-design-guidelines déjà présents et conformes au manifeste, vérifiés par `python3 docs/mvp/preparer_skills.py --role interface --check` depuis la racine. Instructions et dépendances applicatives restent séparées.

## Étape 2 — contrats, chargement et état commun

Ce qui est livré : contrat v0.2 typé et validé à l’exécution, extensions v0.3 **proposées**, fixtures fictives, état partagé (actions et sélecteurs purs), logique F22. Détails, règles et exemples d’API dans [contracts/README.md](contracts/README.md).

| Dossier | Contenu |
|---|---|
| `src/core/contracts/` | Types v0.2, v0.3, modèle interne gelé, port carte `MapPort` |
| `src/core/data/` | `valider.ts` (règles), `charger.ts` (absent / échec / invalide / partiel), empreinte, contrôles géométriques |
| `src/core/errors/` | Codes de problèmes stables, messages en français |
| `src/core/state/` | État, réducteur pur, sélecteurs mémorisés, magasin minimal |
| `src/features/f22/` | Libellés de statut, bannière fictive, disponibilité des entrées par fonction |
| `src/app/coquille.ts` | Application `?paquet=<dossier>` (étape 3 ; remplace le panneau provisoire de l’étape 2), chargée à la demande |
| `fixtures/` | 16 cas générés par `npm run fixtures` (voir son README) |

Commandes supplémentaires, réellement exécutées :

```sh
npm run fixtures          # régénère fixtures/ (déterministe)
npm test                  # 63 tests Vitest unitaires + intégration (fixtures, pannes, erreurs partielles)
HAIES_PAQUET_REEL=<dossier contenant les 4 exports L2> npm test   # + paquet réel, en lecture seule
npm run dev:fixtures      # puis http://127.0.0.1:5173/?paquet=valid/complet/ ou /?composants
npm run test:smoke        # tests navigateur bureau/mobile (voir étape 3)
```

Paquet réel L2 (branche `l2/diagnostic-h11-2016`, `0c5cfb9`), copié hors du dépôt et relu en lecture seule : accepté, 15 520 tronçons et 610 boisements, 0 avertissement (longueurs et surfaces cohérentes à 10 % près avec la géométrie), empreinte des paramètres identique, F09/F13 « indisponibles » (indicateur null, aucun scénario). Chargement en 145 ms sous Node, disque local ; ce n’est pas une mesure réseau ni navigateur.

Poids après build : accueil HTML+CSS+JS ≈ 5,7 Ko bruts (le contrôle du paquet n’y est pas chargé) ; module de contrôle 29,9 Ko bruts / 10,2 Ko gzip, chargé seulement avec `?paquet=`.

Environnement de cette vérification : Linux x64, Node 24.22.1 / npm 11.19.1, `npm ci` strict (après assouplissement de la plage de versions). Les tests navigateur ont tourné sur Chromium headless shell 1243 préinstallé, le navigateur de Playwright 1.65 n’étant pas téléchargeable dans cet environnement. Non vérifié : macOS, Firefox, WebKit.

## Étape 3 — design et composants de base

Ce qui est livré : direction de DESIGN.md appliquée (tokens, typographie système, échelle 13/14/16/18/22 px, espacements 4–32 px), composants communs (`src/shared/ui/`), disposition (barre haute, panneau latéral à onglets Haies/Données, zone de carte avec légende ; bascule explicite carte/liste sur mobile), impression, et galerie `?composants`. La liste et les filtres sont branchés sur l’état partagé de l’étape 2. Au-delà de 200 lignes, la liste invite à affiner la recherche ; la virtualisation viendra avec F01/F04. La zone de carte affiche un état « Carte en préparation » honnête jusqu’à l’étape 4.

Contrôles réellement exécutés (Linux x64, Node 24.22.1, `npm ci` strict) :
- `npm test` : 86 tests réussis, dont **22 mesures de contraste WCAG** calculées depuis `tokens.css`. Exemples : texte 12,69:1 ; texte secondaire sur sélection 4,97:1 ; bouton principal 6,41:1 ; bannière fictive 6,16:1 ; bord de contrôle 3,44:1 ; pointillés de chemin 3,44:1. Le séparateur pâle (1,35:1) n’est que décoratif.
- Playwright, 16 tests réussis et 2 ignorés volontairement (bureau/mobile, Chromium headless 1243) : disposition, bannière, recherche, filtres, état vide avec action, onglet Données, légende avec couche indisponible, bascule mobile, lien d’évitement, onglets au clavier (flèches, Début), anneau de focus présent, paquet refusé, échec réseau avec « Réessayer », adresse externe refusée, impression (contrôles masqués, provenance visible, fond blanc), galerie sans erreur, absence de défilement horizontal.
- Captures bureau et mobile inspectées. Deux défauts trouvés et corrigés : débordement du panneau latéral et provenance absente à l’impression.
- Paquet réel L2 servi au navigateur (test temporaire hors dépôt) : liste affichée en 591 ms, 200 lignes sur 15 520, aucune erreur console.

Poids après build : accueil HTML+CSS+JS 15,6 Ko bruts (CSS 11,5 Ko / 2,9 Ko gzip) ; application chargée à la demande 34,8 Ko + 5,5 Ko JS (14,2 Ko gzip). Non vérifié : Firefox, WebKit, lecteurs d’écran réels, impression papier physique.

## Étape 4 — carte, liste et fiche

Premier parcours métier complet : charger un paquet, voir haies et bois, sélectionner depuis la liste **ou** la carte, lire la fiche, la fermer et retrouver le cadrage.

| Fichier | Rôle |
|---|---|
| `src/map/adaptateur-leaflet.ts` | Seul import de Leaflet ; implémente `CarteInteractive` (MapPort étendu de façon additive) |
| `src/features/f01/index.ts` | Branche l’état sur la carte (paquet, sélection, filtres = mêmes IDs que la liste) ; testé avec une fausse carte |
| `src/features/f04/index.ts` | `contenuFiche` (pur) et `construireFiche` : attributs source / résultats calculés / provenance, référence datée, « non calculé » ≠ « 0 (calculé) », réseau associé, sélection personnelle, Échap pour fermer |
| `src/app/coquille.ts` | Liste à identifiants cliquables, fiche à la place de la liste, focus rendu au déclencheur, bascule mobile, Leaflet chargé à la demande |

Comportements : clic sur la carte = sélection sans déplacement ; sélection depuis la liste = objet rendu visible (zoom seulement s’il est invisible) ; « Recentrer sur le pilote » ; **aucun fond distant par défaut** (aucune requête externe) ; « Fond IGN » facultatif, et son échec laisse les couches affichées.

Contrôles réellement exécutés (Linux x64, Node 24.22.1, `npm ci` strict) :
- `npm test` : 98 tests réussis (dont fiche F04 et branchement F01 avec fausse carte) ; intégration avec le paquet réel : 22 réussis.
- Playwright, 31 tests réussis et 3 ignorés volontairement (bureau/mobile, Chromium headless 1243), dont 16 tests du parcours `tests/e2e/exploration/` (voir son README).
- Paquet réel L2 servi au navigateur (test temporaire hors dépôt) : carte affichée en 882 ms, sélection → fiche en 59 ms, recherche en 117 ms (95 résultats), tas JS ≈ 157 Mo, aucune erreur console ; captures inspectées.
- Captures bureau et mobile inspectées. Trois défauts trouvés et corrigés : filtres visibles sous la fiche (`[hidden]` écrasé), fond gris de Leaflet, chevauchements sur mobile. Deux améliorations ajoutées : zoom sur une haie trop petite pour être vue, total formaté.

Constat sur les données réelles, signalé à C1 et non modifié ici : `composante_id` vaut par exemple `c('h', 10)`, c’est-à-dire l’affichage brut d’un tuple Python. Il s’affiche tel quel dans la fiche.

Poids : Leaflet et sa feuille de style ≈ 45 Ko + 6 Ko gzip, chargés seulement avec `?paquet=` ; l’accueil n’en charge rien. Limites : objets non sélectionnables au clavier directement sur la carte (la liste couvre ce parcours) ; contour officiel du pilote absent du contrat (cadrage sur l’emprise des données) ; Firefox et WebKit non vérifiés.

## Étape 5 — pilote réel et sources

**L’application ouvre désormais le pilote réel par défaut** : cliché H11 DREAL 2016, soit 15 520 haies et 610 bois, sans indicateur ni scénario. Les fixtures restent accessibles avec `?paquet=…`, l’écran sans données avec `?accueil`.

| Élément | Rôle |
|---|---|
| `data/sources.json`, `data/paquet.json` | Catalogue de provenance (extension v0.3) et manifeste du paquet réel, construits depuis `02_donnees/registre_telechargements.json` (empreinte, date) et `06_registre_socle_recu.md` (licence lue) |
| `scripts/preparer-donnees.mjs` (`npm run donnees`, lancé par `npm run build`) | Copie d’affichage `data/` → `public/data/` (ignorée par Git) : coordonnées arrondies à 6 décimales, JSON compact, transformation ajoutée à la provenance ; identifiants et mesures inchangés |
| `src/features/f21/` | Définitions uniques (terme, définition, interprétation), catalogue des sources, couches sans source signalées, source du fond IGN embarquée |
| Fiche, légende, onglet Données | Fiche : licence, bouton « Voir la source et la licence », définitions dépliables. Légende : bouton « Sources des couches ». Onglet Données : sources et définitions |

Contrôles réellement exécutés (Linux x64, Node 24.22.1) :
- `npm run build` : copie générée, 7 228 Ko → 6 085 Ko bruts, soit 659 Ko en gzip pour tout le paquet.
- `npm test` : 104 tests réussis, dont la copie réelle passée au contrat complet. Effectifs 15 520 / 610 / 0, empreinte `cb423ff2…`, 0 avertissement, propriétés identiques à `data/`, aucune couche sans source.
- `HAIES_PAQUET_REEL=data npm test` : 24 tests d’intégration réussis.
- Playwright : 37 tests réussis et 3 ignorés volontairement. Le pilote réel s’ouvre sans erreur ni requête externe ; la fiche réelle mène à la source H11 (« Licence Ouverte 2.0 (lecture documentée) », millésime 2016 ≠ récupération 2026-11-07) ; la définition est identique dans la fiche et dans l’onglet Données ; la légende mène aux sources.
- Captures inspectées. Deux défauts corrigés : `id` de définitions dupliqués, taille de texte des transformations.

Limites : géométries métriques (EPSG:2154) conservées par le producteur dans `04_pipeline/l2`, l’application ne lit que la copie d’affichage. Tests Python de L2 non rejoués ici (`geopandas` et données brutes absents de cet environnement). `composante_id` réel au format `c('h', 10)`, à normaliser par C1. Aucune priorité affichée, D01 étant ouverte.

## Reprise

Branche `codex/etape-01-base-technique`, basée sur `5d8f1db` de `docs/conception-mvp-19` (PR #16 encore ouverte lors du contrôle). Réalisation vérifiée : `b1b0a04f847f6c71d8d64f706f1ebf3d90ccc9e9`, publiée dans la [PR #17](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/17). Voir [REPRISE](../docs/mvp/REPRISE.md) pour le passage de relais courant. Étape 2 : branche `claude/etape-02-contrats` (PR #18). Étape 3 : `claude/etape-03-design` (PR #19). Étape 4 : `claude/etape-04-carte-fiche`, empilée sur #19. Données, contrats, Python et calculs existants préservés.

## Étape 6 — recherche et secteurs (vérifiée le 9 novembre 2026)

Recherche par nom de commune avec/sans accents, code INSEE ou ID exact de haie ; homonymes distingués par leur code, navigation aux flèches/Entrée/Échap. Le champ existant est renommé « Filtrer les identifiants de haie » et son aide explicite la recherche technique par fragment. Le tableau affiche les chiffres du pilote ou de la commune, sa couverture et les définitions, avec retour au pilote. Zoom et filtres de liste ne changent pas les chiffres.

29 communes réelles préparées ; limites administratives 2026 croisées avec le réseau 2016 et le périmètre officiel Natura 2000. Préparation et règles : `04_pipeline/secteurs/README.md`. Complément `secteurs.json` v1.0, compatible avec les paquets précédents. L’application charge toujours le réel par défaut, sans fond distant. Fixtures F02/F06 : `?paquet=fixtures/valid/secteurs/` avec `npm run dev:fixtures`.

Les tests Python L2 ont été rejoués : 22 réussites dans l’environnement existant du socle. Les trois tests synthétiques de secteur passent ; les 29 communes conservent longueurs et surfaces à la précision flottante indiquée dans le contrôle du pipeline. Aucune décision D01–D03 prise, pas de fragmentation ou classement réel. `composante_id` reste un identifiant opaque du producteur L2, non normalisé ici.

Contrôles exécutés sous macOS arm64, Node 24.16.0/npm 11.13.0 : `npm ci`, `npm run build` (inclut types et génération), `npm test` (116 réussis, 1 ignoré), `HAIES_PAQUET_REEL=$PWD/data npm test` (117 réussis), `npm run browsers:install`, `npm run test:smoke` (41 réussis, 3 cas mobile préexistants ignorés). Captures bureau/mobile relues, parcours accents/homonymes/clavier/lieu inconnu/ID exact et stabilité des chiffres au zoom vérifiés. Paquet généré : 7 771 Ko bruts / 795 Ko gzip. Depuis la racine : vérificateur de préparation et `git diff --check` réussis. Firefox/WebKit non testés.

## Étape 7 — contexte et réseau associé

Contexte initial limité aux boisements du cliché et aux limites communales ADMIN EXPRESS 2026 déjà livrées : interrupteurs indépendants dans « Couches de contexte », trait discontinu pour les limites, sources et périodes explicites. Les autres couches (eau/routes/MOS) ne sont pas embarquées ; cela limite le poids et n’implique aucune absence sur le terrain. Le fond distant reste facultatif. Aucun nouvel enrichissement spatial n’est produit : pas de jointure de voisinage implicite.

F05 réutilise les `composante_id` opaques de L2, pour les haies et boisements du même paquet. L’action depuis la fiche filtre la liste et surligne tous les membres, y compris les bois, indépendamment du secteur. « Quitter le réseau associé » annule ce filtre/surlignage. Les effectifs et la surface cumulée comptent chaque ID bois une fois. Cette surface n’est pas une union géométrique : les chevauchements entre polygones restent inclus, comme le précise le panneau. Paramètres originaux consultables, aucun seuil ni effet biologique choisi.

L’interface ne recalcule pas de graphe et ne normalise pas les IDs L2. Les tests Python existants `test_structure.py` et `test_nodage.py` couvrent isolé/chaîne/boucle et liens haie-bois ; le test TypeScript contrôle l’index consommé et le parcours navigateur teste bascule des couches, conservation de sélection et annulation. Aucun nouveau contrat de données n’est nécessaire : géométries et références déjà validées via communes/cœur v0.2.

Contrôles étape 7, 9/11/2026 : `npm ci`, `npm run build`, `npm test` (117 + 1 ignoré), `HAIES_PAQUET_REEL=$PWD/data npm test` (118), `npm run browsers:install`, `npm run test:smoke` (45 réussis + 3 ignorés existants). Captures réelles bureau/mobile relues, débordement des paramètres corrigé. Python L2 : 22 tests réussis ; vérificateur de préparation et diff --check réussis. Même environnement macOS/Node et limites navigateurs que l’étape 6.

## Étape 8 — historique descriptif (D02, 9 novembre 2026)

Sélecteur « Millésime historique » : 1947/2010/2016 découpés au même périmètre officiel, catégories haie/CR/ZB séparées. « Référence L2 — 2016 » retrouve le catalogue initial (objets entiers, effectifs différents). Les dates brutes sont consultables dans la fiche ; le cas 2010 annee_disp=2000 est signalé sans correction. Pas d’appariement automatique, de disparition qualifiée ni de candidat déduit. [Décision D02](../docs/mvp/DECISION_D02.md), préparation et empreintes : `04_pipeline/historique/`.

Le changement charge/valide le paquet complet avant remplacement, annule fiche/filtres/secteur, conserve le cadrage et replace le focus sur le sélecteur. En cas d’échec, la vue précédente est conservée. Les chiffres du cliché (unions de haies ordinaires et bois) portent sa date ; les statistiques communales historiques et le réseau historique restent non calculés. CR est correctement nommé croissillon ; ZB, haie devenue friche.

Les archives locales de distribution (3 654 844 octets gzip au total) sont extraites au build, sans téléchargement, puis chaque état est chargé à la demande. Le chargement initial du pilote reste à 795 Ko gzip ; ce chiffre exclut les trois états optionnels. Pas de brut/GeoPackage ajouté ni de dépendance Python modifiée.

Commandes exécutées : `npm ci`, `npm run build`, `npm test` (121 réussis, 1 ignoré), `HAIES_PAQUET_REEL=$PWD/data npm test` (122), `npm run browsers:install`, `npm run test:smoke` (49 réussis, 3 cas mobile préexistants ignorés). Trois paquets historiques passent le contrat complet ; tests des chemins, catégories, dPC/composantes null, cas 2000, cadrage, annulation de fiche et panne de millésime. Captures bureau/mobile relues. Python L2 22 tests ; préparation et diff --check réussis. macOS arm64, Node24.16.0/npm11.13.0 ; Firefox/WebKit non contrôlés. La simplification de rendu à 1 m se replie à l’original si la mesure varie de plus de 2 % ; elle ne fixe aucune tolérance d’appariement.

## Étape 9 — différences cartographiques par maille

Sur la référence L2, déplier « Différences cartographiques par maille ». Grille optionnelle 1km (choix de présentation, aucune échelle écologique), comparaisons1947→2016 ou2010→2016, légende sur carte et texte, lecture des valeurs via clic ou liste accessible des293 mailles. Couverture partielle des bords et référence zéro explicites. Aucune qualification d’apparition/disparition ou perte biologique. Les longueurs concernent Nature=haie sur le même périmètre officiel, indépendamment des filtres/zoom. Préparation, empreintes, règles et revue Axel : `04_pipeline/mailles/README.md`.

Contrôles exécutés Node24.16/npm11.13/macOS arm64 : npm ci/build, npm test (123 +1 ignoré), HAIES_PAQUET_REEL=$PWD/data npm test (124), browsers:install et test:smoke (51 +3 ignorés existants), captures bureau/mobile relues. Deux tests Python de grille réussis, conservation réelle aux trois états (<0,000001m), préparation et diff --check. Données initiales générées826Ko gzip (hors archives historiques optionnelles). Firefox/WebKit non testés. Grille retirée sur changement de paquet, sans transfert de valeurs d’un état à l’autre.

## Étape 10 — filtres et sélection personnelle

Plage de longueur en mètres (bornes inclusives), tri par identifiant ou longueur puis ID stable en cas d’égalité. Tous les filtres partagent le sélecteur de la carte/liste/export ; les favoris restent indépendants. Réinitialisation explicite des filtres et du secteur ; aucune métrique manquante inventée.

Ajout/retrait depuis liste/fiche, panneau « Ma sélection », scénarios séparés des objets, confirmation en deux actions pour vider. Sauvegarde locale v1 par source/millésime/fictif et version de paramètres ; le rechargement restaure les IDs de ce jeu. Références absentes signalées, version incompatible non réattribuée. Stockage refusé ou plein : message et sélection temporaire. Schéma et comportement : `src/core/storage/README.md`. ExportScope distingue objets et scénarios (préparation de F19).

Vérifications macOS arm64/Node24.16/npm11.13 : npm ci/build, npm test126+1 ignoré, HAIES_PAQUET_REEL=$PWD/data npm test127, browsers:install et test:smoke57+3 ignorés existants ; stockage/rechargement/filtre/suppression/refus testés au navigateur, captures bureau/mobile relues. Trois tests nouveaux (stockage, versions/types, bornes/tri/IDs export) et vérification documentaire/diff réussis. Sélecteurs navigateur précisés pour distinguer les nouveaux boutons favoris ; aucun contrôle retiré. Données initiales826Ko gzip, autres moteurs non vérifiés.

## Étape 11 — méthode D01 et relais à Marius

D01 choisie par C0 après délégation de Rayan : influence structurelle des paires de bois, sans distance/probabilité d’espèce. Définition, résultats et limites : [DECISION_D01](../docs/mvp/DECISION_D01.md), pipeline `04_pipeline/priorite/`.15 520 parents évalués ;2719 paires de référence ;397 effets positifs,15123 nuls. Un zéro calculé ne signifie pas une haie sans intérêt écologique. Résultats conservés au pipeline : aucune priorité réelle affichée à cette étape, aucune modification du cœur L2.

L’accueil est allégé : recherche/chiffres du secteur en premier, historique replié. Les messages de disponibilité distinguent maintenant méthode D01 retenue et indicateur encore absent du paquet (intégration étape12).

Commandes réellement exécutées macOS arm64/Node24.16/npm11.13 : npm ci/build, npm test126+1 ignoré, HAIES_PAQUET_REEL=$PWD/data npm test127 ; browsers:install/test:smoke57+3 ignorés existants, captures bureau/mobile relues ; préparation et diff --check. Python du socle :5 tests méthode/PC et22 tests L2,32 recalculs réels structurels et24 PC concordants, reproduction du produit à l’octet près. Les commandes de calcul exactes et empreintes sont dans le README du pipeline ; environnement Python non modifié, autres navigateurs non testés.

Arrêt demandé après étape11. Étape12 à lancer par Marius depuis main : contrat/validation/addition des résultats, F09/F10 et explications. D03 reste ouverte, pas de robustesse biologique annoncée.

## Étape 12 — priorités structurelles et explications (F09/F10)

Parcours de démonstration : chercher une commune → déplier « Haies qui relient des bois » → « Classer la liste par influence » et « Mettre en évidence sur la carte » → ouvrir une haie → lire « Pourquoi cette haie ressort ». Le panneau suit le secteur choisi (pilote ou commune) et donne les cinq haies qui séparent le plus de paires de bois, avec un libellé court (`Haie …:6271`, ID complet en infobulle et dans la fiche).

| Élément | Rôle |
|---|---|
| `data/priorites.json` | Copie exacte du produit `04_pipeline/priorite/reference/priorites.json` (même SHA-256 `19704327…`), déclarée dans `paquet.json` |
| Contrat `priorites` 1.0 | Validation à l’exécution : IDs du catalogue, valeur = 100 × paires / 2 719, rang dense, empreinte des paramètres, millésime et caractère fictif ; règles dans `contracts/README.md` |
| `src/core/data/priorites.ts` | Index pur mémorisé, effet (`positif`/`nul`/`non_calcule`), ordre stable producteur |
| `src/features/f09/` | Panneau, cellule de liste « 280 paires (10,3 %) » / « 0 (calculé) » / « non calculé », méthode et paramètres repliés |
| `src/features/f10/` | Explications déterministes ; chaque phrase liste ses champs et valeurs exactes (« Données utilisées par chaque phrase ») ; `texteExplication` prêt pour l’export F19 |
| F15 / état | Tri « Influence sur les liaisons entre bois » et filtre « Effet sur les liaisons entre bois », proposés seulement si l’extension est valide |
| Carte | `mettreEnEvidence` via le port ; trait épais orangé (`--map-priorite`, contraste mesuré 5,09:1 sur le fond, 2,06:1 sur un bois) et légende ; seul `adaptateur-leaflet.ts` importe Leaflet |

Invariants : `dpc` et `metadata.indicateur` restent `null` (colonne dPC masquée quand les priorités existent et que dpc est null partout ; la fiche renvoie à l’influence). Zéro calculé ≠ non calculé ; « un résultat nul ne signifie pas qu’une haie est sans intérêt écologique » affiché dans le panneau, la fiche et la légende. Réserve D03 (robustesse non évaluée) toujours visible. Aucun bouton de retrait public (F11 exclue), aucun calcul de graphe dans le navigateur. Paquets historiques : panneau indisponible avec la raison. Changement de comportement : un `dpc` fictif ne rend plus F09/F10 disponibles ; seules les priorités D01 le font.

Commandes réellement exécutées le 9 novembre 2026 (Linux x64, Node 24.22.1 / npm 11.13.0 installés depuis le registre npm ; Chromium headless 1243 préinstallé, aliasé pour Playwright 1.65 car `browsers:install` est bloqué par le proxy sur `cdn.playwright.dev`) :

- `npm ci` (0 vulnérabilité), `npm run build` : données 10 902 Ko → 9 523 Ko, **869 Ko gzip** pour le chargement initial (826 Ko avant, +43 Ko dus aux priorités ; historiques optionnels exclus).
- `npm test` : 144 réussis + 1 ignoré ; `HAIES_PAQUET_REEL=$PWD/data npm test` : 145 réussis. Nouveaux : `tests/unit/f09/priorites.test.ts` (empreinte identique, contrat réel 15 520/2 719/397/280, 7 refus, tri stable, filtres, invariants dpc) et `tests/unit/f10/explication.test.ts` (positif, alternative, isolée, absente, indisponible).
- `npm run browsers:install` : échec réseau (proxy) ; `npm run test:smoke` : **61 réussis + 3 ignorés existants** (57 + 4 nouveaux, `tests/e2e/exploration/priorites.spec.ts`). Deux attentes adaptées au comportement voulu : message dPC de la fiche réelle et arrêt clavier supplémentaire « Haies qui relient des bois ».
- Captures bureau (1280×800) et mobile (Pixel 7) relues : panneau, carte mise en évidence, liste classée, fiche positive, fiche nulle. Défauts corrigés après relecture : identifiants complets illisibles dans la liste courte, légende recouvrant l’état du fond, accords « 1 paire … n’est plus reliée » et « autres haies ».
- Python (3.9.25, GeoPandas 1.0.1, Shapely 2.0.7, NetworkX 3.2.1, environnement recréé selon `requirements.txt`) : 5 tests priorité, 22 tests L2, `preparer.py` reproduit `priorites.json` à l’octet près.

Limites : Firefox/WebKit et macOS non testés ici ; lecteurs d’écran réels non testés ; export F19 non livré (étape 16). Une haie à effet nul n’est pas qualifiée (doublée ou hors chemin entre bois : non distingué). Le réseau associé cité dans l’explication vient des composantes L2 ; la partition des bois est identique à D01, celle des haies n’a pas été recontrôlée séparément.

## Étape 13 — liaisons candidates à restaurer (F12)

Parcours : déplier « Liaisons candidates à restaurer » → lire les tracés anciens peu couverts aujourd'hui, par statut → cocher « Mettre en évidence sur la carte » → ouvrir une liaison → « Montrer sur la carte ». Les cas indéterminés/maintenus et la méthode sont repliés.

| Élément | Rôle |
|---|---|
| Contrat `candidats` 1.0 | Extension descriptive validée à l'exécution (statut, raison obligatoire pour indéterminé/exclu, couverture < seuil pour un candidat, traçabilité source, gain nullable) ; règles dans `contracts/README.md` |
| `src/features/f12/` | Panneau, résumé par statut et par année, détail par liaison, réserves D02, méthode/paramètres repliés |
| Carte | `afficherCandidats`/`montrerCandidat` via le port ; tracés en tirets, liaison entière non tronquée (MultiLineString) ; seul `adaptateur-leaflet.ts` importe Leaflet |
| F22 | F12 disponible si l'extension est valide ; sinon repli catalogue, sinon « en attente du socle EPSG:2154 » |

Invariants : aucune disparition prouvée (« un tracé ancien n'est pas une parcelle disponible », « 2016 ne décrit pas le terrain actuel » affichés) ; cas ambigus marqués « indéterminé » avec raison ; aucun regroupement automatique ; aucun calcul dans le navigateur ; gain « non calculé » tant que le pipeline ne l'a pas produit. Conforme au complément D02 (T = 10 m, couverture < 50 %).

**Portée de cette livraison :** interface et contrat livrés **sur fixtures conformes**. Les tracés métriques historiques 1947/2010 (EPSG:2154) et le recalcul des gains ne sont pas disponibles dans cet environnement (seuls les GeoPackages 2016 du socle y sont) : **aucune liaison candidate réelle sur le pilote** — le panneau l'indique. Production réelle en attente du producteur C1 sur le socle, comme le prévoit le complément D02. Ce n'est pas un échec : la fiche F12 admet une fin « limites déclarées ».

Commandes réellement exécutées le 9 novembre 2026 (Linux x64, Node 24.22.1 / npm 11.13.0 ; Chromium 1243 aliasé, `browsers:install` bloqué par le proxy) :
- `npm ci` (0 vulnérabilité), `npm run build` : 869 Ko gzip (inchangé vs étape 12).
- `npm test` : 152 réussis + 1 ignoré ; `HAIES_PAQUET_REEL=$PWD/data npm test` : 153 réussis. Nouveaux : `tests/unit/f12/candidats.test.ts` (contrat : couverture < seuil, raison, millésime, année, doublon ; résumé ; multi-tronçons ; disponibilité) et fixtures d'intégration.
- `npm run test:smoke` : **65 réussis + 3 ignorés existants** (4 nouveaux via `tests/e2e/exploration/candidats.spec.ts` ; 1 attente clavier adaptée au nouveau panneau).
- Python inchangé (aucune modification) : priorité 5, L2 22 rejoués OK. `verifier_preparation.py` et `git diff --check` OK.
- Captures bureau/mobile relues (panneau, carte tirets, détail liaison).

Limites : macOS, Firefox/WebKit, lecteurs d'écran non testés ; **candidats réels absents** (socle historique indisponible ici) ; gains non calculés ; scénarios de restauration (F13) et sensibilité (F17) hors périmètre (étapes 14/15). Les valeurs du complément D02 restent à reconfirmer sur le socle avant toute production réelle.

## Étape 14 — scénarios de restauration précalculés (F13)

Parcours : déplier « Scénarios de restauration » → choisir un scénario → basculer « Référence » / « Avec la liaison » → ouvrir un tronçon ajouté → « Remettre à zéro ». Indicateur avant/après avec unité, variation (absente si une valeur manque, sans pourcentage sur une référence nulle), longueur, statut (« fictif » / « calculé — effet biologique non validé » / « non validé »). Ajout du scénario à « Ma sélection ».

| Élément | Rôle |
|---|---|
| `src/features/f13/` | Panneau, bascule, valeurs « non calculé » ≠ « 0 (calculé) », liste des tronçons ajoutés, remise à zéro |
| Carte | `afficherScenario` via le port : référence = liaison masquée, résultat = trait plein ; style seulement |
| Coquille | Re-rendu sur changement de scénario, cadrage sur les tronçons ajoutés, focus conservé sur la bascule et le sélecteur |

Sans nouveau contrat (lecture de `scenarios.json` v0.2). Retrait (F11) non proposé. Pilote réel : `scenarios = []`, état expliqué (scénarios en attente des liaisons candidates réelles), carte conservée.

Commandes réellement exécutées le 9 novembre 2026 (Linux x64, Node 24.22.1 / npm 11.13.0 ; Chromium 1243 aliasé, `browsers:install` bloqué par le proxy) : `npm ci` (0 vulnérabilité), `npm run build` (869 Ko gzip, inchangé), `npm test` 155 + 1 ignoré, `HAIES_PAQUET_REEL=$PWD/data npm test` 156, `npm run test:smoke` **69 + 3 ignorés existants** (4 nouveaux, `tests/e2e/restauration/scenarios.spec.ts` ; 1 arrêt clavier ajouté). Python inchangé : priorité 5, L2 22. `verifier_preparation.py` et `git diff --check` OK. Captures bureau/mobile relues (référence, résultat, panneau).

Limites : démonstration sur fixture uniquement (aucun scénario réel tant que les candidats réels et leur recalcul D01 ne sont pas produits sur le socle) ; question de contrat indicateur v0.2 / métrique D01 à trancher avec C1 (voir `contracts/README.md`) ; macOS/Firefox/WebKit non testés.

## Étape 15 — sensibilité aux raccords (F17, D03)

Livraison du contrat `sensibilite` 1.0 et du panneau « Sensibilité aux raccords », sur fixtures : dénominateur, taille du groupe de tête (top 50 avec égalités), Jaccard/Spearman par tolérance, entrées/sorties, rangs denses, transitions nul ↔ positif, influence et plage de paires perdues. Retour à 0 m réversible ; accès aux fiches, filtres locaux de lecture, pagination avec focus conservé et tableaux défilables au clavier. Le test 10 m est distinct ; dispersion et poids des bois ne sont pas testés. Le panneau porte sur tout le pilote, indépendamment des filtres carte/liste ; il ne modifie aucune couche ou priorité F09.

Le rapport est produit hors navigateur par `04_pipeline/sensibilite/rapporter.py`, à partir de résultats déjà calculés. Ce script ne définit aucun raccord et ne calcule aucun graphe. Contrôle indépendant des coefficients, IDs, valeurs et rangs à la lecture ; comparaison de la référence réelle avec le produit D01. Le contrat et le relais C1 sont dans `contracts/README.md` et `04_pipeline/sensibilite/README.md`.

Démonstration locale : `npm run dev:fixtures` puis ouvrir `/?paquet=valid/sensibilite/` (cas incomplet : `/?paquet=valid/sensibilite-incomplete/`). Les nouveaux paquets répétitifs sont générés et ignorés par Git ; `npm run fixtures` les reproduit avec Python 3.9+ et sa bibliothèque standard. `npm test` et `npm run test:smoke` les préparent automatiquement. Pas de dépendance Python/JavaScript ajoutée ; les fichiers locaux supplémentaires des dossiers de fixtures sont préservés par le générateur.

Recette du 9 novembre 2026 : macOS arm64, Node 24.16.0 / npm 11.13.0, Python 3.9.6, Playwright 1.65.0 / Chromium installé 1254 (Chrome for Testing 158.0.8127.18). Commandes depuis `05_application/` :

- `npm ci` : 74 paquets, zéro vulnérabilité signalée.
- `npm run build` : types et compilation réussis ; données du pilote 869 Ko gzip, inchangées ; module coquille 35,3 Ko gzip environ (mesure Vite, après ajout F17).
- `npm test` : 181 réussis + 1 ignoré existant ; `HAIES_PAQUET_REEL=$PWD/data npm test` : 182 réussis.
- `npm run test:smoke` : 75 réussis + 3 ignorés existants, dont 6 nouveaux parcours F17 bureau/mobile ; ordre clavier existant adapté au nouveau panneau, sans désactivation de contrôle. Captures bureau/mobile et détail relues.
- Depuis la racine : `python3 -m unittest discover -s 04_pipeline/sensibilite -p 'test_*.py'` : 6 tests réussis ; `python3 docs/mvp/verifier_preparation.py` : 108 documents / 19 fonctions / 18 étapes ; `git diff --check` : OK. `python3 docs/mvp/preparer_skills.py --role interface --check` : trois guides conformes.

Limites : **aucune variante réelle** ; règle de raccord exacte et production des résultats attendues de C1. « Stabilité non évaluée » sur le pilote ; les fixtures ne permettent aucune qualification réelle. Les anciennes `variantes` v0.3 restent lisibles, mais ne rendent plus F17 disponible sans le nouveau rapport D03. Firefox, WebKit et lecteurs d’écran non testés ; aucune nouvelle preuve sur Linux. Les données réelles, y compris le fichier de priorités existant, sont inchangées ; aucun déploiement. Branche `codex/etape-15-sensibilite` depuis `442854a` ; réalisation `9bd13e0`, [PR #35](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/35) vers main.

## Étape 16 — exports et fiche imprimable (F19)

Déplier « Exporter / imprimer », choisir « Ma sélection » ou « Résultats filtrés », puis CSV, JSON, fiche HTML autonome ou aperçu imprimable. Les objets sélectionnés masqués restent inclus ; les résultats filtrés ne sont pas tronqués aux 200 lignes de l’écran. Les scénarios choisis sont exportés séparément, avec leurs géométries de contexte ; aucun gain cumulé. Valeurs exactes, null distinct de zéro, sources/licences/statuts, paramètres/empreintes, définitions et limites. Fiche unique : mêmes phrases F10 et champs sources. Listes : toutes les valeurs et définitions, sans répéter des milliers d’explications individuelles.

CSV : UTF-8 BOM, `;`, guillemets doublés, CRLF ; types de lignes documentés dans `contracts/README.md`. Cellules textuelles de type formule neutralisées ; `id_json` conserve l’ID exact. Le JSON garde les données sources, dont les géométries d’affichage. La carte SVG de la fiche est locale, schématique, sans fond IGN ni bibliothèque distante, et ne sert à aucune mesure. L’aperçu se ferme avec Échap et rend le focus au bouton ; impression/PDF par le navigateur.

Recette exécutée le 9 novembre 2026, macOS arm64 / Node24.16.0 / npm11.13.0 / Chromium1254 : `npm ci` (0 vulnérabilité), `npm run build` (données869Ko gzip inchangées, coquille40,25Ko gzip), `npm test` 187+1ignoré, `HAIES_PAQUET_REEL=$PWD/data npm test` 188, `npm run test:smoke` **79+3ignorés existants**. Six tests unitaires d’export (relecture CSV, formules/accents, null/zéro, portée,250objets,sources/HTML échappé) et4parcours navigateur ajoutés. PDFs navigateur1objet/60objets :4/5pages A4 rendues avec Poppler et toutes relues ; aperçus bureau/mobile inspectés. `python3 docs/mvp/verifier_preparation.py` (108documents) et `git diff --check` OK. Les tests sont des preuves de rendu, pas une validation scientifique.

Limites : le fond de la carte n’est pas repris ; les chiffres réels absents restent non calculés ; la mise en page n’a été vérifiée que dans Chromium, pas Firefox/WebKit/lecteurs d’écran. Aucune donnée réelle modifiée ni déploiement. Branche `codex/etape-16-exports` depuis `38bf7eb` ; réalisation `fcb8e06`, [PR #36](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/36) vers main. Étape17 autorisée par Rayan, arrêt avant18.

## Étape 17 — consultation hors connexion et paquet local (F24)

Sur le build de production : déplier « Consulter hors connexion » → « Préparer ou mettre à jour la copie ». Attendre le rechargement et « Copie prête hors connexion ». Le pilote, ses sources et les historiques embarqués restent alors consultables ; les exports fonctionnent sans connexion. Première ouverture sans ressources préalables non promise. Le fond IGN facultatif reste distant, sans cache de tuiles. Aucun chiffre réel absent n’est complété.

Une version regroupe tous les fichiers et leurs SHA-256/tailles. Préparation explicite, marqueur écrit seulement à la fin, activation d’un corpus complet et rechargement cohérent ; candidat incomplet/corrompu refusé, ancienne copie conservée. Les anciennes copies de la même portée sont nettoyées. Stockage refusé/incomplet expliqué ; effacement confirmé, sélection personnelle conservée. Détails dans `src/offline/README.md`.

Paquet transportable : `npm run paquet:local` génère `livraison/haies-local-<version>.zip`. Extraire l’archive, lancer `python3 demarrer.py`, puis ouvrir `http://127.0.0.1:8000/`. Python3.9+ suffit sans bibliothèque supplémentaire ni npm. Le serveur est limité à cet ordinateur. Pour isoler une nouvelle version, extraire ailleurs et choisir un autre port (`--port 8001`). L’archive contient le site, le lanceur, les instructions et la licence Leaflet ; elle est générée, pas commitée.

Recette du 9 novembre2026, macOSarm64 / Node24.16.0 / npm11.13.0 / Python3.9.6 / Chromium1254 :

- `npm ci`, `npm run build` : OK,0vulnérabilité ; données de référence869Ko gzip inchangées ; corpus hors ligne **38fichiers /35120602octets** (33,5Mio environ ; hors petits manifeste/worker). Version de recette `a34a09760845`.
- `npm test` : **190+1ignoré** ; `HAIES_PAQUET_REEL=$PWD/data npm test` : **191réussis**.
- `npm run test:smoke` : **89réussis+3ignorés existants**, dont10nouveaux parcours hors ligne bureau/mobile et ordre clavier adapté. Réseau du contexte réellement coupé : rechargement, fiche/source, scénario fictif réversible et exports ; mise à jour/échec d’intégrité, stockage refusé et effacement conservant les sélections vérifiés. Trois unités ajoutées sur manifeste/empreinte/distribution.
- `npm run paquet:local`, puis `python3 scripts/paquet-local.py` après la recette finale : archive **4683377octets**. CRC ZIP et38empreintes vérifiés après extraction ; lancement effectif du `demarrer.py` extrait sur4188, sans npm, zéro requête distante, rechargement sous coupure navigateur réussi. Sur cette exécution locale : première liste236ms, préparation231ms, liste après rechargement hors ligne224ms. Mesures ponctuelles de cette machine, sans garantie pour d’autres appareils.
- Captures bureau/mobile et paquet extrait relues. `python3 docs/mvp/verifier_preparation.py` :108documents ; `git diff --check` OK ;6tests Python du rapport D03 inchangé rejoués avec succès. Aucun calcul scientifique relancé.

Limites : garantie limitée au corpus du manifeste (pas à un dossier arbitraire passé en URL), stockage navigateur disponible ou paquet local extrait, pas de première ouverture web sans fichiers ; Firefox/WebKit/lecteurs d’écran non testés. Les scénarios hors ligne testés sont fictifs ; C1 doit encore fournir règle de raccord et résultats réels. Aucun déploiement. Branche `codex/etape-17-hors-ligne` depuis `766445b` ; réalisation `83f4e15`, [PR #37](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/37) vers main. **Arrêt avant l’étape18 : recette finale non lancée.**

## C1 — résultats réels intégrés (9 novembre 2026)

Les indisponibilités réelles décrites dans les comptes rendus précédents des étapes 13–17 sont levées par cette livraison. Le pilote propose 6 224 objets historiques candidats, 165 indéterminés et le bilan de 28 525 maintenus. F12 charge les fiches progressivement par 50, avec filtre par année ; un même lieu peut figurer dans plusieurs clichés. Les 13 restaurations isolées à gain positif sont lisibles et réversibles sur la carte, sélectionnables et exportables, y compris hors connexion. Les 6 211 gains nuls restent consultables en F12, sans déduction d’un intérêt écologique nul.

D03 est calculée sur les cinq tolérances : groupes de tête de 56/50/50/50/76 haies ; critères de stabilité non satisfaits à 1/2/5 m, **classement sensible aux raccords**. Le raccord utilise toutes les proximités haie–haie/haie–bois ≤ T avec liens supportés par les parents, référence L2 exacte conservée à 0 m. Règle et preuves dans [le README C1](../04_pipeline/c1/README.md), contrat `restaurations` 1.0 dans [contracts](contracts/README.md). Le cœur v0.2 et les 15 520 haies/610 bois restent intacts ; tous les dpc et metadata.indicateur sont null. Ni dispersion ni poids de bois ajouté.

Les produits sont versionnés en trois archives gzip déterministes : **517 942 octets** au total. `npm run build` les extrait dans `data/` (copies ignorées par Git) et génère `public/data/` ; aucun accès réseau pour ces données au build. Copie de données 1 365 Ko gzip ; corpus hors ligne complet d’environ 45,6 Mo décompressés (41 fichiers). Aucune acquisition supplémentaire ni donnée brute ajoutée à Git. Provenance, licence H11 et empreintes dans les registres et le contrôle C1.

Commandes réellement exécutées dans `05_application/`, macOS arm64/Node24.16.0/npm11.13.0 :

```sh
npm ci
npm run build
npm test                              # 199 réussis + 1 ignoré
HAIES_PAQUET_REEL=$PWD/data npm test    # 200 réussis
npm run test:smoke                     # 89 réussis + 3 ignorés existants
```

Depuis la racine : `python3 docs/mvp/verifier_preparation.py` et `git diff --check` ; Python du socle : six tests C1, cinq priorité, 22 L2 ; 85 retraits réels et 51 restaurations vérifiés par copies complètes, deux productions identiques à l’octet. Captures bureau/mobile relues ; correction du cadrage à la première ouverture mobile d’un scénario, légende de la liaison et reset vérifiés. Le parcours réel hors ligne inclut maintenant sensibilité et restauration.

Limites : référence 2016, pas de terrain actuel, faisabilité, foncier, coût, effet biologique ou risque de franchissement évalué ; pas de somme des gains. Firefox/WebKit/lecteurs d’écran non testés ; pas de nouvelle preuve Linux. Sources et autres lots préservés. Branche `codex/c1-resultats-reels` depuis `bd9baf8` ; réalisation `f4bb60d`, [PR #38](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/38) vers main, fusion après contrôles. Étape 18 (recette finale) non effectuée ici. Aucun déploiement.

## Étape 18 — recette finale et livraison (9 novembre 2026)

Recette des 19 fonctionnalités sur le paquet réel, sur bureau, mobile et clavier, avec coupure réseau réelle, reconstruction indépendante et paquet final. Rapport : [RECETTE_ETAPE18](../docs/mvp/RECETTE_ETAPE18.md) ; couverture critère par critère : [COUVERTURE_ETAPE18](../docs/mvp/COUVERTURE_ETAPE18.md).

Cinq défauts constatés puis corrigés :
- `telecharger.py --source` cassé ;
- cadrage d’un scénario perdu pendant une animation de zoom ou avant le chargement de la carte ;
- réserve D03 « pas encore évaluée » alors que le classement est sensible ;
- coquille « cass » ;
- panneau hors ligne refermé et focus perdu après préparation.

Nouveaux parcours : `tests/e2e/recette/recette-18.spec.ts` (exports réels confrontés aux sources, millésime, clavier seul, bilans C1, fichiers refusés), deux parcours de cadrage dans `tests/e2e/restauration/scenarios.spec.ts`, deux parcours hors ligne réels.

Commandes réellement exécutées dans `05_application/`, macOS arm64/Node24.16.0/npm11.13.0, commit `aba7386` :

```sh
npm ci
npm run build                          # données 1 365 Ko gzip ; copie hors ligne 41 fichiers, 45,6 Mo
npm test                               # 200 réussis + 1 ignoré
HAIES_PAQUET_REEL=$PWD/data npm test   # 201 réussis
npm run test:smoke                     # 105 réussis + 5 ignorés (3 existants, 2 sans objet sur mobile)
npm run paquet:local                   # haies-local-*.zip, lancé extrait par python3 demarrer.py
```

Depuis la racine : `python3 docs/mvp/verifier_preparation.py`, `git diff --check`, tests Python (C1 6, priorité 5, L2 22, sensibilité 6, secteurs 3, mailles 2, téléchargement 1).

Le paquet de livraison s’assemble avec `python3 06_livrables/preparer_livraison.py --sortie <dossier neuf>` après `npm run paquet:local`, sur un arbre Git propre. Il réunit le ZIP local, le code source, les données utilisées, les licences, les instructions et la recette ; il reste hors Git.

Limites : Firefox, WebKit, lecteurs d’écran, Linux et Windows non testés ; coupure réseau simulée par Chromium ; licence du code à décider par l’équipe. Branche `etape-18-recette-livraison` depuis `cbc0b0f` ; [PR #39](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/39) vers main. Aucun déploiement ; la fusion finale est une action distincte.

## Corrections de l’audit final — 9 novembre 2026

Base main9b696db (PR39 fusionnée). Les corrections sont détaillées dans [le tableau de clôture](../docs/mvp/audit/CORRECTIONS_2026-11-09.md) et [la traçabilité des sources](../docs/mvp/audit/UTILISATION_DONNEES.md).

- Licence MIT validée par l’équipe et confirmée par Rayan ; LICENSE à la racine et dans les paquets, données LO2 et Leaflet BSD inchangés.
- Géométries du cœur et des extensions contrôlées structurellement avant rendu ; ligne plate, point unique, mauvaise profondeur et anneaux non fermés refusés.
- Archives historiques régénérées : provenance propre à1947/2010/2016 et source de découpe, géométries/valeurs inchangées.
- Périmètres expliqués dans les panneaux et exports : réseau d’étude H11 entier ; statistiques/historique découpés au site officiel. Aucun paramètre D01–D03 changé.
- Routes/hydrographie retirées de PR40 sur demande de Rayan après revue de Marius ; proposition F03 isolée sur une branche depuis main. Aucune nouvelle couche livrée avec la correction d’audit.
- Deux manifestes d’empreintes (sources/servis), contrôle du ZIP et du commit propre du build, MIT embarquée. Les fichiers servis ne sont plus annoncés identiques à l’octet aux archives versionnées.

Poids après séparation : données1365Ko gzip, corpus43fichiers/45622695octets décompressés. Le contexte précédemment livré pesait4833675octets JSON (595747gzip) et se chargeait au démarrage ; il est retiré de cette version. Aucun téléchargement nouveau, sources originales préservées. La consultation locale se lance par Python standard sans npm, selon 06_livrables/LIRE_MOI.md.

Les résultats de vérification, révision et PR de cette correction sont consignés dans le tableau de clôture et le relais. Les limites de la recette18 restent valables : pas de nouvelle preuve Firefox/WebKit/lecteur d’écran/Linux/Windows ni de validation terrain, foncière, biologique ou de coût. Aucun déploiement. Fusion de la correction après revue distincte.

Réalisation principale `f31d9c0`, [PR40](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/40) vers main. Contrôles corrigés :214+1ignoré,215avec paquet réel,Chromium111+5ignorés existants ; Python livraison2/historique1/C1 6/L2 22/priorité5/sensibilité6/secteurs3/mailles2/téléchargement1. Les commandes complètes sont relancées sur la révision de remise avant assemblage. Le paquet final est identifié par le SHA du commit et son manifeste ; les preuves de lancement sont jointes hors Git. Aucun autre lot fusionné ou modifié.

### Reprise après revue de Marius

Les anciennes preuves ci-dessus portent sur d6e3d21. `geometries.test.ts` vérifie maintenant neuf contre-exemples (sept lignes, deux polygones) et un cas de conservation des lignes valides : dix tests réussis. La recette vérifie aussi l’absence de requête contexte.json et de cases routes/hydro. `06_livrables/test_integrite.py` vérifie les refus sous Python normal et optimisé ; aucun assert ne subsiste dans les deux contrôleurs de livraison. Le workflow `.github/workflows/verification-mvp.yml` relance installation, compilation, tests, paquet réel, Chromium bureau/mobile et Python sur Ubuntu ; attendre le résultat avant fusion. Aucun résultat externe n’est supposé acquis.

Contrôles de cette reprise exécutés sur macOS : npm ci/build OK ; npm test211réussis+1ignoré, HAIES_PAQUET_REEL=$PWD/data npm test212réussis ; npm run test:smoke111réussis+5ignorés existants (y compris absence de chargement contexte). Python : livraison3tests en mode normal puis3en mode -O ; historique1/C1 6/L2 22/priorité5/sensibilité6/secteurs3/mailles2/téléchargement1 réussis. L’assembleur lancé sous -O sur arbre modifié refuse avant création de sortie. Vérification préparation112documents et git diff --check OK après installation (un premier lancement concurrent avec npm ci a rencontré un fichier node_modules supprimé ; relance après installation réussie). Ces résultats ne remplacent pas le contrôle Linux en attente.
## Proposition F03 séparée — brouillon

Routes/hydrographie du socle comme repères uniquement. Après revue de PR40, Rayan demande une contribution séparée depuis main. Date de fin d’acquisition lue au registre, deux tests et archive reproduite à l’octet. Taille servie4833675octets ; chargement réseau actuellement initial malgré cases désactivées : point ouvert bloquant l’intégration. Aucun nouveau résultat scientifique ; la PR40 porte séparément les corrections A1–A6. Ne pas livrer cette branche en l’état.

## Finalisation PR41 — remarque de Marius

Lecture de contexte.json réellement différée à l’activation ; cache d’une lecture validée par paquet, demandes simultanées mutualisées, réessai après erreur. Aucun4,8Mo de contexte au démarrage ordinaire. La copie hors ligne complète est téléchargée seulement sur demande explicite de préparation ; activation ensuite locale. Les géométries restent identiques,5m de simplification déjà documentés. Rayan autorise la fusion après contrôles ; voir REPRISE et le journal pour les résultats propres à la version finale. PR40 intégrée dans maina166914. Aucun déploiement.

10 novembre2026 — Contrôles de finalisation PR41 : npm ci/build ; npm test218réussis+1ignoré, HAIES_PAQUET_REEL=$PWD/data npm test219réussis ; npm run test:smoke113réussis+5ignorés existants. Les quatre parcours F03 bureau/mobile vérifient0lecture initiale,1lecture après activation, rendu différent avec/sans couches, sélection et sources conservées, fichier corrompu refusé. Hors ligne préparé : activation routes/hydro et scénario réel/export réussis. Python51tests (livraison3,contexte2,historique1,C1 6,L2 22,priorité5,sensibilité6,secteurs3,mailles2,téléchargement1) réussis ; livraison3sous -O. Vérificateur112documents et diff OK. Deux échecs préliminaires provenaient d’un test cherchant SVG alors que le rendu est Canvas ; remplacé par comparaison des images de carte, sans retirer le contrôle de rendu. Vérificateur documentaire : parcours des dépendances réellement exclu avant descente, mêmes112documents contrôlés ; évite une exploration inutile de node_modules. Données scientifiques inchangées ; CI Linux et paquet du commit propre à vérifier avant fusion autorisée.
