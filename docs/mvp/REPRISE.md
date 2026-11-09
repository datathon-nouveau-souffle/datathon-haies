# État courant et reprise autonome

Mise à jour : 9 novembre 2026, Codex (Rayan). Étapes 1–17 fusionnées ; étape 18 non commencée. Production réelle C1 réalisée sur `codex/c1-resultats-reels` depuis main `bd9baf8` ; réalisation `f4bb60d`, [PR #38](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/38) vers main, fusion après contrôles. Aucun déploiement.

## Première action de reprise

Vérifier `git status`, `git log` et les PR ouvertes. Préserver les modifications locales, le relais local `codex/relais-c1` (`f61f36a`) et les anciens lots #2/#3/#5. Lire D01/D02/D03 et [la production C1](../../04_pipeline/c1/README.md), puis la fiche [18](etapes/18.md) si la recette finale est demandée. Ne plus annoncer les variantes ou les données historiques métriques absentes : elles ont été calculées sur le socle local de Rayan et les produits compacts sont livrés dans le paquet.

## Tableau courant

| Lot | État | Preuve / propriétaire | Suite |
|---|---|---|---|
| C0 | Étapes 1–17 intégrées | #30/#32/#33 pour 12–14 ; #35/#36/#37 pour 15–17 ; dernière fusion bd9baf8 | Recette finale 18 distincte |
| C1 | Production réelle D02/D03 et restaurations intégrée à l’application | Codex pour Rayan, réalisation f4bb60d, PR #38 ; contrôle et README dans 04_pipeline/c1 | Publication puis recette sur le même paquet |
| C2 | Carte, liste, fiche livrées | F01/F04, catalogue L2 préservé | Recette transversale |
| C3 | F12 et F17 alimentées par les données réelles | 6 224 candidats, 165 indéterminés ; cinq variantes de raccord | Revue terrain des cas, pas de décision de plantation automatique |
| C4 | F13 réel via extension restaurations 1.0 | 13 scénarios isolés à gain positif, sans dPC | Ne pas sommer les gains |
| C5 | Sélection, sources, exports livrés | #36 + géométrie/métrique/provenance C1 dans les exports | Recette finale |
| C6 | Consultation hors connexion livrée | #37 + résultats C1 sous coupure réseau | Étape 18 non effectuée |

## Décisions et limites actuelles

- D01 reste `influence_paires_bois_v1`, 2 719 paires reliées à 0 m, 15 520 haies, 610 bois. Tous les `dpc` et `metadata.indicateur` restent null. Référence reproduite exactement.
- D02 applique la couverture par objet, 10 m et seuil strict 50 %. 34 914 objets historiques examinés ; 28 525 maintenus comptés au bilan, sans charger leurs géométries. Catégorie ambiguë, trace non simple ou date brute 2000 : indéterminé. Pas de regroupement entre années, donc pas 6 224 projets distincts.
- D03 précise maintenant la règle de proximité haie–haie et haie–bois avec liens virtuels supprimés avec leurs parents. Toutes les paires admissibles, pas de nouveau lien bois–bois. Résultat réel : **classement sensible aux raccords** ; Jaccard/Spearman sous les seuils à 1/2/5 m. 10 m séparé. Dispersion et poids des bois non décidés ni testés.
- Contrat scénarios résolu par `restaurations` 1.0 : métrique `paires_bois_reliees_v1`, liaison historique hors catalogue 2016, références/valeurs/empreintes contrôlées. 13 gains positifs de 1 à 27 paires ; 6 211 gains nuls consultables en F12. Un même lieu peut apparaître dans deux années.
- Ni validation biologique, ni terrain actuel, foncier, coût ou franchissement de routes/bâtiments évalués. Les libellés historiques de composantes L2 sont conservés ; ils ne pilotent pas les calculs C1.
- Firefox, WebKit, lecteurs d’écran et Linux non retestés ici. Aucun déploiement automatique.

## Preuves C1 et reproduction

Python du socle conservé : 3.9.6, GeoPandas 1.0.1, Shapely 2.0.7, NetworkX 3.2.1. Six tests C1, cinq priorité et 22 L2 réussis. 85 retraits réels et 51 restaurations comparés au graphe complet (tous les scénarios positifs inclus). Deux productions indépendantes : trois JSON et audit CSV identiques à l’octet ; sources et L2 intacts. Archives déterministes : 517 942 octets, extraction locale automatique au build.

macOS arm64, Node 24.16.0/npm 11.13.0 : `npm ci`, `npm run build`, `npm test` (199 + 1 ignoré), `HAIES_PAQUET_REEL=$PWD/data npm test` (200), `npm run test:smoke` (89 + 3 ignorés existants). Contrôles des scénarios réels sur bureau/mobile et sous coupure réseau ; captures relues, cadrage mobile corrigé. Depuis la racine : `python3 docs/mvp/verifier_preparation.py`, `git diff --check`. Résultats détaillés, commandes et limites dans le README applicatif et le journal unique. Corpus hors ligne : 41 fichiers, environ 45,6 Mo décompressés.

## Mode de travail

Mandat Rayan : terminer C1 en autonomie ; recette 18 reste une étape distincte. Une branche depuis main, une PR vers main, fusion après tous les contrôles requis. Écrire au journal unique, mettre à jour ce tableau, l’état des étapes et le README ; préserver les entrées et les travaux d’autrui. Arrêt sur décision scientifique réellement manquante, donnée indispensable absente ou conflit de comportement. Frontières : seul l’adaptateur Leaflet importe Leaflet, aucun calcul de graphe dans le navigateur, null = non calculé, fictif signalé, aucun déploiement.
