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

Mise à jour : 10 novembre 2026. Ce fichier est le **point courant unique** ; le journal reste l’historique daté. Avant toute intervention, vérifier Git, les PR et les modifications locales : les liens ci-dessous ne dispensent pas de cette vérification.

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

## Contribution courante : nettoyage documentaire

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
