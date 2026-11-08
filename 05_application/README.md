# Application Haies — base technique

Étape 1 (PR #17) et étape 2 (contrats, chargement, état commun) implémentées le 8 novembre 2026 ; revue humaine et fusion encore attendues. Écran de démarrage, plus un panneau de contrôle du paquet (`?paquet=`). Aucun écran métier ni calcul scientifique.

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
| `src/app/controle-paquet.ts` | Panneau provisoire `?paquet=<dossier>`, chargé à la demande |
| `fixtures/` | 16 cas générés par `npm run fixtures` (voir son README) |

Commandes supplémentaires, réellement exécutées :

```sh
npm run fixtures          # régénère fixtures/ (déterministe)
npm test                  # 63 tests Vitest unitaires + intégration (fixtures, pannes, erreurs partielles)
HAIES_PAQUET_REEL=<dossier contenant les 4 exports L2> npm test   # + paquet réel, en lecture seule
npm run dev:fixtures      # puis http://127.0.0.1:5173/?paquet=valid/complet/
npm run test:smoke        # 10 tests navigateur (5 × bureau/mobile)
```

Paquet réel L2 (branche `l2/diagnostic-h11-2016`, `0c5cfb9`), copié hors du dépôt et relu en lecture seule : accepté, 15 520 tronçons et 610 boisements, 0 avertissement (longueurs et surfaces cohérentes à 10 % près avec la géométrie), empreinte des paramètres identique, F09/F13 « indisponibles » (indicateur null, aucun scénario). Chargement en 145 ms sous Node, disque local ; ce n’est pas une mesure réseau ni navigateur.

Poids après build : accueil HTML+CSS+JS ≈ 5,7 Ko bruts (le contrôle du paquet n’y est pas chargé) ; module de contrôle 29,9 Ko bruts / 10,2 Ko gzip, chargé seulement avec `?paquet=`.

Environnement de cette vérification : Linux x64, Node 24.22.1 / npm 11.19.1, `npm ci` strict (après assouplissement de la plage de versions). Les tests navigateur ont tourné sur Chromium headless shell 1243 préinstallé, le navigateur de Playwright 1.65 n’étant pas téléchargeable dans cet environnement. Non vérifié : macOS, Firefox, WebKit.

## Reprise

Branche `codex/etape-01-base-technique`, basée sur `5d8f1db` de `docs/conception-mvp-19` (PR #16 encore ouverte lors du contrôle). Réalisation vérifiée : `b1b0a04f847f6c71d8d64f706f1ebf3d90ccc9e9`, publiée dans la [PR #17](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/17). Voir [REPRISE](../docs/mvp/REPRISE.md) pour le passage de relais courant. Étape 2 sur la branche `claude/etape-02-contrats`, empilée sur #17. Attendre la demande explicite avant l’étape 3. Données, contrats, Python et calculs existants préservés.
