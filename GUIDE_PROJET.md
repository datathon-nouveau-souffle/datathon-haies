# Guide du projet — Haies du bocage

Document courant unique pour utiliser, développer et reprendre le MVP. Les décisions scientifiques, licences et preuves gardent leurs documents propres. Le [README](README.md) est la porte d’entrée courte ; le [journal](DATATHON_2026_journal_decisions.md) reste l’historique unique des décisions.

## Sommaire

- [Utiliser la version finale](#orientation)
- [État courant et reprise](#etat)
- [Développer et vérifier](#developper)
- [Architecture et comportements à préserver](#architecture)
- [Reproduire données et calculs](#reproduire)
- [Historique et preuves](#historique)

<a id="orientation"></a>
## Utiliser la version finale

[Télécharger le livrable publié](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/mvp-final-2026-11-10), décompresser le ZIP de livraison, puis le ZIP **haies-local-859c735c214d.zip** intérieur. Dans ce second dossier : `python3 demarrer.py`, puis http://127.0.0.1:8000. Python3.9+ et sa bibliothèque standard suffisent pour le lanceur. Laisser le terminal ouvert. Pas d’ouverture via file:// ni de site hébergé sur GitHub Pages.

Routes et hydrographie sont désactivées au départ : les activer dans « Couches de contexte ». Leur première activation lit et valide le fichier de4833675octets, ensuite réutilisé ; aucune lecture initiale. La préparation explicite de la copie hors connexion inclut volontairement tout le corpus. Le fond IGN distant reste facultatif, hors cache.


<a id="etat"></a>
## État courant et reprise

Mise à jour : 11 novembre 2026. Ce fichier est le **point courant unique** ; le journal reste l’historique daté. Avant toute intervention, vérifier Git, les PR et les modifications locales : les liens ci-dessous ne dispensent pas de cette vérification.

**Dernier ajustement de la version locale** — Dans Historique, le choix sur la carte ou dans la liste met la maille en évidence. Un second clic sur la même maille retire la sélection. Choisir « Choisir une maille… » réinitialise la sélection. Les pointillés signalent une couverture partielle. La palette de l’indice affiche Faible en orange, Modéré en jaune et Intermédiaire en vert clair. Les haies, les liaisons candidates, les routes et l’hydrographie s’affinent au dézoom. La légende permet de masquer et de réafficher les haies et les croissillons séparément si le millésime contient ces tracés. La légende donne aussi accès aux limites communales, aux routes et à l’hydrographie. Les sources se consultent dans le panneau Sources. L’application ouvre la carte du pilote avec le panneau replié et le fond IGN activé si le navigateur est en ligne. Paquet local de cet ajustement : `05_application/livraison/haies-local-79d5269249c1.zip`.

### Reprise après la PR #52 — étape 1

- **Base de développement vérifiée sur GitHub** : [main au commit `7d9ff47`](https://github.com/datathon-nouveau-souffle/datathon-haies/commit/7d9ff47f316fd685404dc3a91851f9b3cf77b0f9), [PR #52 fusionnée](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/52). Le blob Git de `05_application/data/indices-contexte.json.gz` est `42260180af3bd42c5faf93061b8b09763ead6773`, identique dans la copie locale et sur cette révision de main. La copie locale était sur `07d39be`, avec `origin/main` local à `7a99089` et des fichiers non suivis à préserver. Pour le prochain lot, actualiser les références et partir de main confirmée dans une copie de travail dédiée.
- **Version distribuée** : le paquet publié référencé ci-dessous est celui de `90f2848`. Pour la démonstration des scores, identifier et contrôler séparément le build utilisé.
- **PR ouvertes à la vérification du 11 novembre** : #46 à #51, toutes basées sur `7a99089`. Leurs diffs sont cumulatifs. Examiner les apports propres à chaque PR sur la base #52 avant d’en reprendre une partie.

| PR | Apport à reprendre ou à examiner | Point de raccord avec la #52 |
| --- | --- | --- |
| [#46](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/46) | Référence pour les noms courts et la recherche par identifiant court. | Dans `coquille.ts` et la fiche F04, conserver le tri par score, la liste repliable et les deux niveaux de lecture. Garder l’identifiant complet pour les jointures et les exports. |
| [#47](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/47) | Référence pour les raccourcis de démonstration et leurs tests. | Le raccourci de tête des Haies clés utilise les paires séparées. La démonstration du score global doit nommer son propre ordre. |
| [#48](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/48) | Référence pour le mode de coloration par influence structurelle. | Dans l’adaptateur Leaflet, distinguer ce mode de la coloration par indice relatif et expliciter les filtres applicables à chaque mode. |
| [#49](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/49) | À coordonner avec le chantier Historique et la légende des couches. | Vérifier qu’un changement de millésime retire la coloration et les filtres propres au score 2016. |
| [#50](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/50) | À reprendre dans le lot exports si le PNG est retenu. | L’image doit indiquer la métrique, la légende, la portée et le millésime actifs. |
| [#51](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/51) | Référence pour les plages de longueur et de paires séparées. | Vérifier le cumul et la réinitialisation des filtres, ainsi que la concordance entre carte, liste et export filtré. |

**Contrôles à rejouer sur la révision de démonstration** : build et typecheck, tests du paquet réel, puis parcours ciblés carte/liste/fiche au clavier et sur petit écran, seuils de classe et score absent, changement de millésime, exports et préparation hors connexion. Les preuves de l’ancienne release concernent sa propre révision.

**Étapes 2 et 3** : l’indice relatif au pilote 2016 est nommé de la même façon dans la légende, la liste et la fiche. Les classes sont lisibles en toutes lettres. La légende précise le périmètre de ses effectifs et le panneau Haies clés nomme le retrait simulé. Les six teintes demandées et leurs seuils sont conservés. Quatre teintes ont été assombries pour dépasser un contraste de 3:1 sur le fond local uni.

Pour reproduire la preuve de sensibilité, depuis la racine :

```sh
python3 05_analyse_criteres/scripts/verifier_poids_voisinage.py 05_application/data/indices-contexte.json.gz
```

Sur le produit SHA-256 `a791393a2deddaf9f1cd499c0b0a9565b4af8fd85be62d36c38da81a17b36448`, le passage de 20 % à 10 % pour le voisinage donne **17 haies communes dans les deux top 20**. Les valeurs avant normalisation et les rangs sont :

| Haie | Score combiné 20 % → 10 % | Rang |
| --- | --- | --- |
| 6271 | 0,582603 → 0,582418 | 2 → 3 |
| 15590 | 0,576553 → 0,584995 | 3 → 1 |

Les scores individuels, le graphe et les moyennes des voisines restent fixes. Le classement de référence utilise le score livré, celui de la variante le score combiné avant min-max. Les égalités sont départagées par identifiant complet. D03 traite séparément les effets des raccords sur la métrique structurelle.

**Étape 4 — comparaison** : dans Explorer, ouvrir « Comparer les haies 6271 et 15590 » ou choisir deux lignes. La comparaison reste disponible lorsqu’un filtre masque une haie choisie. Les en-têtes ouvrent les fiches. Échap ramène le focus à l’action qui a ouvert la fiche. L’ajout à Ma sélection utilise le mécanisme existant et évite les doublons.

**Démonstration (90 secondes)** : six étapes, une phrase par étape. Les chiffres viennent des données actuelles (haie 6621, carte de 2016).

| Temps | Écran | À dire | À montrer |
|---|---|---|---|
| 0–10 s | Accueil | « Cette carte montre les haies de la zone et celles qui comptent le plus. » | La carte et la question en tête de page. |
| 10–25 s | Carte, sélecteur | « Deux façons de colorer : la note de la haie, ou les liaisons coupées si elle disparaît. » | Basculer « Colorer les haies selon : » ; la légende change. |
| 25–45 s | Haies clés | « Voici les haies à protéger d'abord. » | Ouvrir la liste, cliquer la haie 6621. |
| 45–60 s | Fiche | « Si la haie 6621 disparaît, 280 des 2 719 liaisons entre bois sont coupées (10 %). » | Lire les deux mesures et la phrase « Ce sont deux mesures différentes ». |
| 60–80 s | Restaurer | « Planter 137 m de haie rétablirait 27 liaisons. » | Ouvrir le premier scénario, voir la carte de restauration. |
| 80–90 s | Ma sélection | « Je garde ces haies pour les vérifier sur le terrain. » | Ajouter à Ma sélection, ouvrir l'export. |

Ne pas dire « score » ni « indice » : dire « note de la haie » et « liaisons coupées ». Mode de couleur conservé entre les écrans ; sélecteur grisé pour 1947 et 2010 (les deux mesures sont calculées sur la carte de 2016).

**Vérification** : build et contrôle TypeScript. Playwright sur la référence réelle, à 1 280 et 390 px : valeurs, inversion, ouverture au clavier, retour de focus, tableau sans débordement et ajout des deux haies à la sélection. Le parcours depuis la liste conserve la recherche après fermeture de la fiche et annonce le total filtré. Les contrôles de fond IGN restent distincts.

**Étape 5 — liste, Expert et exports** : Explorer pagine les haies de la référence 2016 par groupes de 200 après filtrage et tri. La page, le tri et le filtre restent en place au retour d’une fiche. Les lignes affichent un nom court et la longueur, avec l’identifiant complet en infobulle et dans la fiche Expert. Le lieu affiché lorsqu’un secteur est actif est celui du filtre, pas une affectation communale de chaque haie.

Expert présente les contributions pondérées, les voisines consultables, leurs poids reconstruits, le score combiné et les bornes du min-max. Sur les 14 777 haies ayant des voisines, la moyenne reconstruite depuis les longueurs livrées s’écarte de moins de 6 × 10⁻¹² du produit. Pour 6271, 0,582602834 / 0,583709119 donne 0,998 à trois décimales.

L’export « Résultats filtrés » suit les classes actives et couvre toutes les pages. « Ma sélection » conserve les haies masquées. CSV, JSON et HTML restituent le score relatif, le score individuel, la classe et les paramètres de l’indice, en plus des mesures structurelles existantes. Le PNG de la PR #50 n’est pas intégré à ce lot.

**Vérification** : build et TypeScript réussis. Playwright sur le paquet réel a vérifié le retour à la page 2 et à la ligne d’origine, la navigation d’une voisine, les 25 identifiants de la classe Très élevé dans les exports, et la conservation d’une haie masquée dans Ma sélection. À 390 px, un export depuis la page 2 a restitué les 15 520 haies du jeu complet. Le produit de scores conserve le blob `42260180`.

**Étape 6 — fiabilité de l’indice** : le générateur reconstitue l’identifiant complet H11 à partir du fichier source et du numéro d’enregistrement. Il refuse les doublons et les univers divergents et enregistre les empreintes de `priorites.json` et `troncons.geojson`. Il distingue une couverture MOS insuffisante, une voisine non renseignée, une référence constante et une référence sans score combiné. Les cas sans résultat restent à `null`. Pour reproduire sans remplacer la référence, utiliser `calculer_indice.py --sortie /chemin/vers/une-copie.json.gz` en plus des arguments du [guide de calcul](05_analyse_criteres/INDICE_IMPLEMENTE.md).

La régénération locale a produit 15 520 lignes strictement identiques aux lignes de la référence livrée. L’archive versionnée reste au blob `42260180`. Le build génère un résumé de 1 114 166 octets (197 364 en gzip mesuré localement) pour la carte, le tri et la portée des exports. Le détail de 13 253 420 octets est lu à la demande pour la fiche, la comparaison ou l’export. Les deux fichiers proviennent de la même archive et figurent dans le manifeste hors connexion avec leur empreinte. Le cache hors ligne sert les fichiers du manifeste par URL exacte, après validation de leur contenu, même si le serveur de prévisualisation ajoute `Vary: Origin`.

**Contrôles** : 4 tests Python (cas sans score, référence constante, zéro et doublon), 8 tests Vitest ciblés sur les données réelles et les exports, build et reprise sans rechargement après un 404 du résumé et un détail JSON invalide. La comparaison des lignes régénérées couvre aussi les scores, rangs et classes. Après préparation de la copie et rechargement réseau coupé dans Chromium, la comparaison 6271 / 15590 et la fiche 6271 (0,998) restent consultables.

**Étape 7 — sensibilité du composite** : [protocole, résultats et reproduction](05_analyse_criteres/SENSIBILITE_COMPOSITE.md). Les raccords à 2 et 5 m conservent 12 et 10 haies du top 20. Le rayon de 200 m décale le rang médian de 1 022 places. La référence est reproduite exactement. Les variantes restent des scénarios de comparaison.

**Étape 8 — fiche terrain.** Dans Restaurer, ouvrir « Préparer la visite terrain » depuis une liaison candidate ou son scénario. La fiche HTML imprimable conserve la source, la référence, la longueur, le gain simulé, le motif, l’état des contrôles et les observations saisis au moment du téléchargement.

**Étape 9 — repérage.** Les tracés 18080 et 11982 sont repérés dans [la préparation des visites](05_analyse_criteres/VERIFICATION_TERRAIN.md). Le second intersecte en plan un tronçon BD TOPO classé « Chemin ». Les constats de présence, d’accès et de faisabilité restent à relever sur place.

**Étape 10 — recette et paquet local.** Le plan de l’audit détaillait les étapes jusqu’à 9. L’étape 10 a donc été consacrée à la recette du parcours et à l’archive autonome de travail `05_application/livraison/haies-local-ac2b8cc08e0f.zip`. Taille 8 061 939 octets. SHA-256 `b4a57df8126fb1def0ac21b4bdba319eec7740f600a4a7154953154a29ae12b7`. Les 46 fichiers du manifeste ont été contrôlés après empaquetage. Le parcours Chromium depuis l’archive extraite a vérifié deux téléchargements HTML à 1 280 et 390 px et l’accès à la fiche depuis le scénario 11982. Le build et 22 tests ciblés passent. L’archive correspond à la copie de travail locale.

## Version publiée

- Étapes1–18 fusionnées par PR39 ; corrections PR40 et contexte à la demande PR41 fusionnés.
- Main constatée avant nettoyage : `90f28488793d2bf99ec24bbd373deecd618e214a` ; [PR41 clôturée](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/41).
- [Release finale `mvp-final-2026-11-10`](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/mvp-final-2026-11-10), ZIP `haies-livraison-90f28488793d.zip`, 20142807 octets ; SHA-256 `6fd1c513b2bd0b1fee3a7ce9b195be99be9417676c3e34962ce681570daeac20`.
- [Lancement sans compilation](README.md#télécharger-et-ouvrir-lapplication), [développement](GUIDE_PROJET.md#developper), [reproduction](GUIDE_PROJET.md#reproduire), [documents historiques](GUIDE_PROJET.md#historique).

## Vérifications de la version publiée

Sur d70779a, arbre source identique au commit de fusion90f2848 : npm ci/build,218tests+1ignoré puis219sur paquet réel ;113parcoursChromium+5ignorés existants. [CI Linux réussie](https://github.com/datathon-nouveau-souffle/datathon-haies/actions/runs/42773343855) :49testsPython+3sous -O ;51testsPython locaux, incluant les2tests de date. ZIP du commit de fusion reconstruit et extrait :0lecture de contexte initiale puis1à l’activation après préparation hors ligne ; scénario2719→2739 et exportsJSON/CSV/HTML contrôlés. Ces preuves concernent cette révision, pas un futur changement.

## Science et limites maintenues

D01 : influence_paires_bois_v1,2719paires de référence,15520haies/610bois ; dpc et metadata.indicateur null. D02 : couverture10m/seuilstrict50%,6224candidats/165indéterminés ; pas regroupement de sites entre années. D03 : classement sensible aux raccords, pas de robustesse écologique ni dispersion/poids des bois validés. Treize scénarios isolés positifs et6211gains nuls ; ne pas sommer les gains.

Réseau H11 entier ; statistiques/historique découpés au site officiel. Routes/hydro : contexte visuel seulement, lecture à la demande ; la préparation hors connexion explicitement demandée copie tout le corpus. Référence2016 ne décrit pas le terrain actuel. Ni foncier, coût, faisabilité ni effets biologiques validés. Firefox/WebKit/lecteurs d’écran/Windows non testés pour cette remise. Code MIT ; licences des données et composants distinctes. Aucun déploiement.

## Historique : nettoyage documentaire (PR #42)

Branche `codex/nettoyage-documentation` depuis90f2848. Mandat : clarifier les entrées, indexer les documents historiques et corriger les indications périmées, sans changement de code, données, paramètres, release ou chemins de calcul. [Inventaire et contrôles](docs/NETTOYAGE_DEPOT.md). La PR doit être relue ; **attendre l’autorisation de Rayan avant fusion**. Aucune nouvelle étape19.

Les anciennes PR2/3/5, branches, tags et copies locales sont préservés. Quatre copies locales préexistantes avaient des modifications lors de l’inventaire : ne pas les nettoyer, réinitialiser ou déplacer. Reprise suivante : lire le rapport de nettoyage, vérifier le diff de sa PR et ses contrôles, puis attendre la décision de fusion. Les questions de conservation de branches et de clôture des anciens lots restent séparées.

<a id="developper"></a>
## Développer et vérifier

Pour utiliser la version publiée, suivre le [README](README.md). Pour l’état courant, lire [REPRISE](GUIDE_PROJET.md#etat). Les détails techniques et les résultats historiques restent dans le [README applicatif](GUIDE_PROJET.md#developper) ; ce guide donne le chemin court.

Depuis une copie du dépôt, avec Node 24.16 ou ultérieur de la série 24 et npm 11.13 de la série 11, conformément à `05_application/package.json` :

```sh
cd 05_application
npm ci
npm run build
npm test
HAIES_PAQUET_REEL="$PWD/data" npm test
npm run dev
```

Ouvrir l’adresse indiquée dans le terminal. Les produits compacts versionnés sont extraits automatiquement au build ; ne pas modifier les copies générées. Les dépendances, `dist/`, les résultats de tests et les copies de distribution restent ignorés par Git.

Pour les parcours navigateur, installer Chromium si nécessaire puis lancer :

```sh
npm run browsers:install
npm run test:smoke
```

Depuis la racine : `python3 docs/mvp/verifier_preparation.py` et `git diff --check`. Les dépendances scientifiques et les tests Python sont décrits dans le [guide de reproduction](GUIDE_PROJET.md#reproduire) et le [workflow de vérification](.github/workflows/verification-mvp.yml).

Les [contrats](05_application/contracts/README.md) et [frontières d’architecture](docs/mvp/CONTRATS_ET_REGLES.md) restent applicables : seul l’adaptateur importe Leaflet ; pas de graphe dans le navigateur ; null = non calculé ; fixtures toujours signalées. Les repères de contexte se chargent à l’activation, sauf préparation complète hors connexion explicitement demandée.

Une contribution = branche dédiée et PR. Avant de toucher un lot, vérifier les travaux et PR en cours. La mission de nettoyage n’autorise ni fusion ni déploiement. Les anciennes recettes décrivent leur propre commit ; elles ne dispensent pas de tester une nouvelle version.

<a id="architecture"></a>
## Architecture et comportements à préserver

### Modules et fonctions

`src/app` assemble les vues et gère leur cycle de vie, sans règle scientifique. `src/core/contracts` porte les types et ports ; `src/core/data` valide les paquets à l’entrée ; `src/core/errors` expose des erreurs typées ; `src/core/state` contient actions et sélecteurs purs, sans Leaflet. Les [contrats complets](05_application/contracts/README.md) sont conservés séparément car ils documentent les formats exécutables.

Les19modules `src/features/fxx` consomment ces contrats et l’état partagé par leur API publique `index.ts`. Des fichiers model/view/styles ne sont ajoutés que si nécessaires ; pas de copie des formules scientifiques dans les vues. Tests unitaires dans tests/unit/fxx et parcours e2e dans les dossiers concernés. Aucun import Leaflet direct dans une fonction : passer par MapPort. Les [19spécifications](docs/mvp/README.md#fiches-fonctionnelles) et [18étapes](docs/mvp/ORDRE_DEVELOPPEMENT.md) sont conservées comme exigences et preuves ; leur ancien statut de chantier ne relance aucun mandat.

F09 consomme priorites1.0 (panneau, tri/filtre et évidence carte). F10 expose des explications déterministes dont les phrases portent leurs champs sources, réutilisées par F19. F12 utilise candidats1.0 réels, avec statuts, raisons, couverture et gains précalculés. F13 consomme les restaurations réelles et permet une bascule réversible référence/résultat puis remise à zéro. Les anciennes attentes de producteur des README supprimés sont résolues par C1 ; voir les décisions et l’état courant.

### Carte

`src/map/adaptateur-leaflet.ts` est le seul import Leaflet1.9.4 ; il implémente CarteInteractive/MapPort. Rendu Canvas et tolérance de clic6px. Formes de traits et couleurs proviennent des tokens : haie pleine, candidat en tirets, croissillon pointillé, bois en aplat. `montrer(id)` conserve la vue si l’objet est déjà visible à un zoom lisible (≥14), sinon cadre sur lui. Attribution statique : aucun texte issu des données n’est injecté dans le HTML Leaflet. Bibliothèque et styles chargés à la demande quand un paquet est ouvert. Les anciens chiffres de performances restent dans Git ; ils ne sont pas de nouvelles mesures.

Les repères F03 sont visuels, sans calcul d’obstacle ni effet sur les gains. Sources/date/empreinte/fictif vérifiés avant rendu ; lecture mutualisée par paquet, erreur réessayable, réponse d’une vue détruite ignorée. La sélection est conservée à l’activation/désactivation.

### Sélection et persistance

Clé locale `haies.selection.v1`, registre JSON `{schema_version:1, jeux:{clé:{version,objets,scenarios}}}`. Clé jeu = JSON `[metadata.source, millésime, fictif]` ; version = empreinte des paramètres. Les métriques sont relues dans le paquet, jamais copiées dans la sauvegarde. Jeux, millésimes, fixtures et scénarios homonymes restent distincts.

Une référence absente reste signalée, sans réattribution. Une empreinte modifiée empêche la restauration automatique ; remplacement après action explicite de sélection seulement. Schéma inconnu/malformé : invalidation expliquée, aucun écrasement à l’ouverture ni migration implicite d’IDs. Stockage refusé/plein : état en mémoire et message de non-persistance. Aucun serveur ou partage ; objets et scénarios restent distincts dans l’export.

### Interface et styles

Les fabriques DOM communes insèrent le texte par textContent ; elles ne connaissent ni Leaflet, ni l’état global, ni les formules. Boutons avec libellé/focus explicites et bascules aria-pressed ; champs reliés à un label et à leur aide ; cases sous fieldset/legend ; onglets au clavier (flèches, Début/Fin, tabindex adapté). Les erreurs sont annoncées avec role=alert et une action ; la bannière fictive reste visible. Galerie des états : `?composants`. Formatage français via Intl.NumberFormat dans src/shared/format/nombres.ts, espaces insécables ; null devient « non calculé », jamais0.

`tokens.css` centralise couleurs/dimensions ; les contrastes sont contrôlés par tests/unit/design/contrastes.test.ts. `base.css` gère composants/focus/mouvement réduit, `layout.css` le panneau400px et la bascule carte/liste sous760px. `print.css` masque contrôles/carte, conserve provenance et bannière fictive sur fond blanc.

### Hors connexion

Le build produit offline-manifest.json (SHA-256 du corpus et du modèle de worker, tailles/empreintes par fichier) et haies-sw.js. Le corpus inclut les JSON historiques lus, exclut archives gzip de reconstitution et documents. Installation du worker sans téléchargement ; la demande explicite PREPARER crée un cache par portée/version, refuse redirections/erreurs, vérifie tailles/SHA puis écrit le manifeste de disponibilité en dernier.

Un échec de téléchargement, d’empreinte ou de stockage conserve l’ancienne copie. Après activation d’une version complète, les pages rechargent au changement de contrôleur ; seuls les anciens caches de cette portée sont supprimés. Ressource connue manquante :503, sans reprise d’une autre version réseau. Disponibilité = manifeste et tous les fichiers présents ; si le navigateur efface le stockage, signaler et préparer de nouveau.

L’effacement manuel demande confirmation, désenregistre le worker et supprime les caches de sa portée en conservant la sélection. Mises à jour : seules les sélections compatibles sont conservées, filtres et cadrage reviennent à l’ouverture. Les tests tests/offline/hors-ligne.spec.ts vérifient réseau coupé, mise à jour, corruption, stockage refusé, effacement/annulation et exports ; les fixtures de ces tests n’entrent pas dans la distribution réelle. Première visite sans fichiers ni préparation non garantie ; le mode hors ligne ne produit aucun calcul C1.


<a id="reproduire"></a>
## Reproduire les données et calculs

## Ouvrir la démonstration sans recalcul

Le [livrable publié](README.md) embarque les données effectivement utilisées. Les archives compactes dans `05_application/data/` servent au build ; `public/data/` et `dist/` sont des copies générées. Les fixtures servent aux tests, pas aux résultats réels.

## Reconstituer le socle et les produits

Le [GUIDE_SOCLE](GUIDE_SOCLE.md) explique les copies locales, champs et commandes du socle. Avant un calcul, lire [CHAMPS_UTILISATION](02_donnees/CHAMPS_UTILISATION.md), les registres et D01–D03. Les gros bruts et GeoPackages reçus ne sont pas tous versionnés ; le manifeste conserve URL, dates et SHA. Certains services vivants peuvent ne plus fournir les mêmes octets : ne pas actualiser silencieusement le cliché de référence.

| Chaîne | Instructions faisant autorité |
|---|---|
| Acquisition et préparation du socle | [GUIDE_SOCLE](GUIDE_SOCLE.md), `03_scripts/telecharger.py`, `03_scripts/preparer_socle.py` |
| Segmentation et diagnostic de référence | [L2](04_pipeline/l2/README.md) |
| Priorités D01 | [Priorité](04_pipeline/priorite/README.md) |
| Historique descriptif | [Historique](04_pipeline/historique/README.md) |
| Candidats, restaurations et variantes réelles | [C1](04_pipeline/c1/README.md) |
| Statistiques et grille | [Secteurs](04_pipeline/secteurs/README.md), [mailles](04_pipeline/mailles/README.md) |
| Repères routes/hydrographie | [Contexte](04_pipeline/contexte/README.md) |
| Rapports de sensibilité | [Sensibilité](04_pipeline/sensibilite/README.md) |

Les scripts `02_donnees/telecharger.py` et `03_scripts/telecharger.py` ne sont pas des doublons : le premier lit le catalogue `sources.csv`, le second reconstruit le socle avec contrôles d’empreinte et refus d’écrasement. Ne pas les intervertir.

Installer les dépendances dans un environnement isolé, sans remplacer celui des autres lots :

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r 04_pipeline/l2/requirements.txt
```

Les commandes de calcul et leurs entrées exactes se trouvent dans chaque README ci-dessus. Ne pas lancer toute la collecte régionale pour simplement ouvrir le MVP. La [traçabilité](docs/mvp/audit/UTILISATION_DONNEES.md) distingue calcul, contexte visuel, préparation et exclusion ; le catalogue D01–D49 ne signifie pas 49 bases consommées.

## Assembler une nouvelle livraison

Suivre les [instructions de livraison](06_livrables/LIRE_MOI.md) : commit propre, `npm run paquet:local`, puis assembleur depuis la racine. Le contrôle compare build, commit, manifeste, tailles, SHA et licence. Produire dans un nouveau dossier local, sans écraser un paquet remis. La release finale existante reste immuable ; une nouvelle version se publie séparément après décision explicite.

<a id="historique"></a>
## Historique et preuves

L’historique reste conservé à ses chemins existants : les scripts et anciens liens continuent de fonctionner. Cet index distingue les documents courants des étapes passées, sans créer de copies de données ou de second journal.

## État courant

- [REPRISE](GUIDE_PROJET.md#etat) : point courant unique.
- [D01](docs/mvp/DECISION_D01.md), [D02](docs/mvp/DECISION_D02.md), [D03](docs/mvp/DECISION_D03.md) : décisions, compléments et limites ; textes non réécrits par le nettoyage.
- [Journal unique](DATATHON_2026_journal_decisions.md) : décisions dans leur ordre d’enregistrement.

## Sources historiques conservées

| Ensemble | Comment le lire et où retrouver l’original |
|---|---|
| [Fiche de référence](00_PROJET_HAIES_reference.md), [PLAN_MVP](PLAN_MVP.md) | Cadrage initial des 7–8 novembre ; les questions ouvertes de ces textes ne décrivent pas nécessairement la version finale. Lire les décisions et REPRISE pour la suite |
| [Méthode et veille](03_methode_et_veille) | Recherche et essais exploratoires ; ne remplacent pas D01–D03 ni les produits C1 |
| [Fiches de fonctions](docs/mvp/features), [étapes](docs/mvp/etapes), [missions](docs/mvp/missions) | Spécifications et ordre de construction, pas de nouveaux mandats à exécuter |
| [Vérifications de préparation](docs/mvp/VERIFICATIONS.md) | Contrôles de la conception du 8 novembre, antérieurs au logiciel final |
| [Recette18](docs/mvp/RECETTE_ETAPE18.md), [couverture18](docs/mvp/COUVERTURE_ETAPE18.md) | Preuves datées de l’étape18 ; PR40 et PR41 sont des corrections ultérieures |
| [Audit et corrections](docs/mvp/audit) | Constats, traçabilité et corrections ; les rubriques d’attente sont à lire avec les clôtures des PR40/41 |
| [README applicatif](GUIDE_PROJET.md#developper) | Commandes et comptes rendus successifs par étape ; chaque résultat vaut pour sa révision |
| Ancien README de la racine | [Texte intégral au commit publié](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/90f28488793d2bf99ec24bbd373deecd618e214a/README.md), conservé dans Git sans doublon supplémentaire |
| Ancienne reprise | [Texte intégral au commit publié](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/90f28488793d2bf99ec24bbd373deecd618e214a/docs/mvp/REPRISE.md) |

## Versions et travaux séparés

- [Release finale](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/mvp-final-2026-11-10), commit `90f2848` : paquet prêt à ouvrir, code, données utilisées et preuves.
- [Socle brut du 7 novembre](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/socle-brut-2026-11-07) et [données régionales du 8 novembre](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/donnees-regionales-2026-11-08) : acquisitions distinctes, pas des remplacements du diagnostic H11.
- [PR2](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/2), [PR3](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/3), [PR5](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/5) : contributions non fusionnées à préserver ; leur présence ne signifie pas intégration ou validation scientifique.
- [PR40](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/40), [PR41](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/41) : corrections intégrées avant publication.

Les branches et copies locales de travail ne sont pas supprimées par cette mission. Une éventuelle fermeture de PR ou suppression de branche devra être décidée séparément, après comparaison de ses commits et preuve de conservation.
