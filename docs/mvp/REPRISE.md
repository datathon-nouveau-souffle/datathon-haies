# État courant et reprise autonome

Mise à jour : 9 novembre2026, Codex pour Rayan. Étapes1–18 **fusionnées** : PR39, main9b696db. C1 réel intégré par PR38. Corrections après audit sur `codex/corrections-audit-final`, depuis9b696db ; réalisation principale f31d9c0, [PR40](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/40), preuves dans [le tableau de clôture](audit/CORRECTIONS_2026-11-09.md). Aucun déploiement.

## Première action de reprise

Vérifier Git et la PR de correction avant toute action. PR anciennes2/3/5 intactes ; préserver le relais local codex/relais-c1 et tous les worktrees d’autrui. Il n’existe pas d’étape19. Les corrections de l’audit sont en reprise après la revue de Marius ; aucune fusion avant les contrôles indépendants. La licence MIT du code a été validée par l’équipe, confirmée par Rayan. Données et bibliothèques gardent leurs licences propres.

## Tableau courant

| Lot | État | Preuve | Suite |
|---|---|---|---|
| C0 | Étapes1–18 fusionnées | PR35–39, main9b696db | Revue PR40 de corrections audit |
| C1 | D01/D02/D03 et scénarios réels | PR38 ; calculs inchangés par les corrections | Continuer à signaler limites et classement sensible |
| C2/C3/C4 | Carte, fiche, candidats, scénarios, sensibilité | Paquet réel, contrats stricts ; routes/eau retirées de PR40 après revue | Aucun calcul de faisabilité |
| C5 | Sources, sélection et exports | Provenance par année ; périmètres explicites et manifestes distincts | Contrôler le paquet du commit à livrer |
| C6 | Recette18 fusionnée ; correction en revue | Contrôles de clôture et ZIP reconstruit | Fusion après revue, pas de déploiement automatique |

## Décisions et limites actuelles

- D01 reste `influence_paires_bois_v1`, 2 719 paires reliées à 0 m, 15 520 haies, 610 bois. Tous les `dpc` et `metadata.indicateur` restent null. Référence reproduite exactement.
- D02 applique la couverture par objet, 10 m et seuil strict 50 %. 34 914 objets historiques examinés ; 28 525 maintenus comptés au bilan, sans charger leurs géométries. Catégorie ambiguë, trace non simple ou date brute 2000 : indéterminé. Pas de regroupement entre années, donc pas 6 224 projets distincts.
- D03 précise maintenant la règle de proximité haie–haie et haie–bois avec liens virtuels supprimés avec leurs parents. Toutes les paires admissibles, pas de nouveau lien bois–bois. Résultat réel : **classement sensible aux raccords** ; Jaccard/Spearman sous les seuils à 1/2/5 m. 10 m séparé. Dispersion et poids des bois non décidés ni testés.
- Contrat scénarios résolu par `restaurations` 1.0 : métrique `paires_bois_reliees_v1`, liaison historique hors catalogue 2016, références/valeurs/empreintes contrôlées. 13 gains positifs de 1 à 27 paires ; 6 211 gains nuls consultables en F12. Un même lieu peut apparaître dans deux années.
- Ni validation biologique, ni terrain actuel, foncier, coût ou franchissement de routes/bâtiments évalués. Les routes et l’hydrographie sont retirées de PR40, conservées sur codex/contexte-f03-separe depuis main9b696db ; décision distincte avant intégration. Les libellés historiques de composantes L2 sont conservés ; ils ne pilotent pas les calculs C1. Réseau d’étude H11 entier, statistiques/historique découpés au site officiel ; ces univers sont explicités dans les panneaux/exports.
- Firefox, WebKit, lecteurs d’écran, Linux et Windows non testés ; coupure réseau simulée par Chromium. Code MIT, validation d’équipe confirmée par Rayan. Aucun déploiement automatique.

## Preuves antérieures C1 et reproduction

Python du socle conservé : 3.9.6, GeoPandas 1.0.1, Shapely 2.0.7, NetworkX 3.2.1. Six tests C1, cinq priorité et 22 L2 réussis. 85 retraits réels et 51 restaurations comparés au graphe complet (tous les scénarios positifs inclus). Deux productions indépendantes : trois JSON et audit CSV identiques à l’octet ; sources et L2 intacts. Archives déterministes : 517 942 octets, extraction locale automatique au build.

macOS arm64, Node 24.16.0/npm 11.13.0 : `npm ci`, `npm run build`, `npm test` (199 + 1 ignoré), `HAIES_PAQUET_REEL=$PWD/data npm test` (200), `npm run test:smoke` (89 + 3 ignorés existants). Contrôles des scénarios réels sur bureau/mobile et sous coupure réseau ; captures relues, cadrage mobile corrigé. Depuis la racine : `python3 docs/mvp/verifier_preparation.py`, `git diff --check`. Résultats détaillés, commandes et limites dans le README applicatif et le journal unique. Corpus hors ligne : 41 fichiers, environ 45,6 Mo décompressés.

## Mode de travail

Mandat actuel : corriger les constats de l’audit et démontrer la livraison. Une branche dédiée depuis main, une PR de correction ; revue/fusion distincte selon le processus final. Journal unique, reprise, état et README à actualiser ; les entrées historiques restent préservées. Arrêt sur décision scientifique manquante, donnée indispensable absente ou conflit de comportement. Seul l’adaptateur importe Leaflet ; aucun calcul de graphe navigateur ; null = non calculé ; fictif signalé ; aucun déploiement.

## Vérifications des corrections

Réalisation f31d9c0 et clôture enPR40 : npm ci/build,214+1ignoré puis215réels,Chromium111+5ignorés existants ; provenance historique et intégrité du paquet, anciens testsPython réussis. Les contrôles sont relancés sur la révision finale avant livraison. Corpus44fichiers/≈50,5Mo décompressés, données1936Ko gzip. Les données scientifiques sont inchangées ; seuls la provenance historique et les repères routes/eau évoluent. Les libellés de périmètre sont repris aux exports. Paquet officiel : rebuild sur commit propre, contrôle de son ZIP/manifestes/licences, code MIT. Le tableau de clôture et les preuves jointes au paquet donnent le détail.

## Revue Marius — reprise du 9 novembre

Rayan choisit explicitement la PR séparée pour F03. PR40 retire contrat, archive, sources, code cartographique et tests spécifiques des routes/hydro ; le test des périmètres est conservé indépendamment. Ancien contexte : 595747 octets gzip, 4833675 octets réellement servis, chargé dès le démarrage. Retrait = aucun fichier de contexte dans le corpus PR40, vérifié par build et parcours navigateur.

Contrôles de livraison convertis de assert en ValueError, testés aussi avec python -O ; cas Polygon non fermé et trop court ajoutés aux tests géométriques. La date du contexte vient désormais du registre dans la contribution séparée. Une vérification Linux GitHub Actions est ajoutée ; sa réussite et le nouveau paquet restent à constater avant fusion. Les résultats précédents ci-dessus concernent d6e3d21, pas cette nouvelle révision.

Contrôles de cette reprise exécutés sur macOS : npm ci/build OK ; npm test211réussis+1ignoré, HAIES_PAQUET_REEL=$PWD/data npm test212réussis ; npm run test:smoke111réussis+5ignorés existants (y compris absence de chargement contexte). Python : livraison3tests en mode normal puis3en mode -O ; historique1/C1 6/L2 22/priorité5/sensibilité6/secteurs3/mailles2/téléchargement1 réussis. L’assembleur lancé sous -O sur arbre modifié refuse avant création de sortie. Vérification préparation112documents et git diff --check OK après installation (un premier lancement concurrent avec npm ci a rencontré un fichier node_modules supprimé ; relance après installation réussie). Ces résultats ne remplacent pas le contrôle Linux en attente.
