# État courant et reprise autonome

Mise à jour : 9 novembre 2026, Claude (pour Marius). Étapes 1–17 fusionnées ; **étape 18 réalisée** sur `etape-18-recette-livraison` depuis main `cbc0b0f`, recette au commit `aba7386`, [PR #39](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/39) vers main en attente de fusion humaine ([rapport](RECETTE_ETAPE18.md), [couverture](COUVERTURE_ETAPE18.md)). Avant elle : Production réelle C1 réalisée sur `codex/c1-resultats-reels` depuis main `bd9baf8` ; réalisation `f4bb60d`, [PR #38](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/38) vers main, fusion après contrôles. Aucun déploiement.

## Première action de reprise

Vérifier `git status`, `git log` et les PR ouvertes : la PR d’étape 18 (recette et livraison) attend sa revue ; #2/#3/#5 restent intactes. Aucune étape 19 n’existe : toute suite (fusion, déploiement, choix de licence du code, nouvelle fonction) est une décision explicite de l’équipe. Pour la démonstration, utiliser le paquet de livraison (`06_livrables/preparer_livraison.py`, instructions `06_livrables/LIRE_MOI.md`).

## Tableau courant

| Lot | État | Preuve / propriétaire | Suite |
|---|---|---|---|
| C0 | Étapes 1–17 intégrées ; 18 réalisée en PR | #35/#36/#37 pour 15–17 ; #38 C1 ; étape 18 recette `aba7386` | Fusion humaine de la PR 18 |
| C1 | Production réelle D02/D03 et restaurations intégrée à l’application | Codex pour Rayan, réalisation f4bb60d, PR #38 ; contrôle et README dans 04_pipeline/c1 | Publication puis recette sur le même paquet |
| C2 | Carte, liste, fiche livrées | F01/F04, catalogue L2 préservé | Recette transversale |
| C3 | F12 et F17 alimentées par les données réelles | 6 224 candidats, 165 indéterminés ; cinq variantes de raccord | Revue terrain des cas, pas de décision de plantation automatique |
| C4 | F13 réel via extension restaurations 1.0 | 13 scénarios isolés à gain positif, sans dPC | Ne pas sommer les gains |
| C5 | Sélection, sources, exports livrés | #36 + géométrie/métrique/provenance C1 dans les exports | Recette finale |
| C6 | Hors connexion et recette finale | #37 ; étape 18 : réseau coupé sur paquet réel et ZIP extrait, 0 requête externe ; focus après préparation corrigé | Paquet de livraison hors Git |

## Décisions et limites actuelles

- D01 reste `influence_paires_bois_v1`, 2 719 paires reliées à 0 m, 15 520 haies, 610 bois. Tous les `dpc` et `metadata.indicateur` restent null. Référence reproduite exactement.
- D02 applique la couverture par objet, 10 m et seuil strict 50 %. 34 914 objets historiques examinés ; 28 525 maintenus comptés au bilan, sans charger leurs géométries. Catégorie ambiguë, trace non simple ou date brute 2000 : indéterminé. Pas de regroupement entre années, donc pas 6 224 projets distincts.
- D03 précise maintenant la règle de proximité haie–haie et haie–bois avec liens virtuels supprimés avec leurs parents. Toutes les paires admissibles, pas de nouveau lien bois–bois. Résultat réel : **classement sensible aux raccords** ; Jaccard/Spearman sous les seuils à 1/2/5 m. 10 m séparé. Dispersion et poids des bois non décidés ni testés.
- Contrat scénarios résolu par `restaurations` 1.0 : métrique `paires_bois_reliees_v1`, liaison historique hors catalogue 2016, références/valeurs/empreintes contrôlées. 13 gains positifs de 1 à 27 paires ; 6 211 gains nuls consultables en F12. Un même lieu peut apparaître dans deux années.
- Ni validation biologique, ni terrain actuel, foncier, coût ou franchissement de routes/bâtiments évalués. Les libellés historiques de composantes L2 sont conservés ; ils ne pilotent pas les calculs C1.
- Firefox, WebKit, lecteurs d’écran, Linux et Windows non testés ; coupure réseau simulée par Chromium. Licence du code non déclarée : décision d’équipe. Aucun déploiement automatique.

## Preuves C1 et reproduction

Python du socle conservé : 3.9.6, GeoPandas 1.0.1, Shapely 2.0.7, NetworkX 3.2.1. Six tests C1, cinq priorité et 22 L2 réussis. 85 retraits réels et 51 restaurations comparés au graphe complet (tous les scénarios positifs inclus). Deux productions indépendantes : trois JSON et audit CSV identiques à l’octet ; sources et L2 intacts. Archives déterministes : 517 942 octets, extraction locale automatique au build.

macOS arm64, Node 24.16.0/npm 11.13.0 : `npm ci`, `npm run build`, `npm test` (199 + 1 ignoré), `HAIES_PAQUET_REEL=$PWD/data npm test` (200), `npm run test:smoke` (89 + 3 ignorés existants). Contrôles des scénarios réels sur bureau/mobile et sous coupure réseau ; captures relues, cadrage mobile corrigé. Depuis la racine : `python3 docs/mvp/verifier_preparation.py`, `git diff --check`. Résultats détaillés, commandes et limites dans le README applicatif et le journal unique. Corpus hors ligne : 41 fichiers, environ 45,6 Mo décompressés.

## Mode de travail

Mandat Rayan : terminer C1 en autonomie (fait). Étape 18 réalisée à la demande de Marius ; sa fiche fait de la fusion finale une action distincte du contrôle : PR ouverte, fusion par décision humaine. Une branche depuis main, une PR vers main, fusion après tous les contrôles requis. Écrire au journal unique, mettre à jour ce tableau, l’état des étapes et le README ; préserver les entrées et les travaux d’autrui. Arrêt sur décision scientifique réellement manquante, donnée indispensable absente ou conflit de comportement. Frontières : seul l’adaptateur Leaflet importe Leaflet, aucun calcul de graphe dans le navigateur, null = non calculé, fictif signalé, aucun déploiement.

## Proposition F03 isolée après revue de PR40

Branche codex/contexte-f03-separe depuis main9b696db, décision de Rayan le9/11. Cette proposition conserve uniquement les repères routes/hydro et leur contrat/provenance ; les corrections de l’audit sont enPR40 distincte. État : brouillon, ne pas fusionner. Date lue au registre et reconstruction identique vérifiées ; JSON réellement servi4833675octets, actuellement chargé au démarrage : chargement différé réel reste à développer avant toute intégration. Autres paramètres/données scientifiques inchangés.
