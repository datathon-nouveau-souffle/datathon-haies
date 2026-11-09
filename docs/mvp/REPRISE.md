# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Claude (pour Marius). Étapes1–13 fusionnées dans main (complément D02 #31), étape14 réalisée (F13 sur fixtures). Vérifier Git et l’état des PR à la reprise.

## Publication

Conception #16, étapes1–5 #17–#22 et exports L2 #14/#15 intégrés. Mode de travail #23 fusionné ; étapes6–11 #24–#29, étape12 #30, complément D02 #31 et étape13 #32 fusionnés. Étape14 : référence et PR dans le relais ci-dessous.

## Prochaine action — étape 15 (D03 consignée)

**Étapes 13 et 14 livrées sur fixtures (F12 candidats, F13 scénarios).** D03 est consignée ([DECISION_D03](DECISION_D03.md)) : l'étape 15 (F17) peut être lancée pour le contrat et l'interface ; le calcul réel des variantes attend la règle de raccord exacte de C1. Données réelles encore absentes : candidats et scénarios à produire par C1 sur le socle EPSG:2154 ; question de contrat ouverte (valeurs de scénario v0.2 liées à `metadata.indicateur`, que D01 garde à null). Les étapes 16 (exports) et 17 (hors ligne) ne dépendent pas de D03 mais suivent l'ordre fixé.

## Mode de travail (décision de Marius, 8 novembre 2026)

Remplace, pour l’IA qui développe (C0), l’arrêt après chaque étape prévu par les fiches et la fusion par un tiers :

1. L’IA développeuse **pousse automatiquement** sa branche d’étape et **ouvre elle-même la PR**, sans attendre de validation : une étape = une branche partant de `main` = une PR **vers `main`** (jamais de PR empilée sur une autre branche ; si c’est inévitable, rebasculer la base sur `main` avant fusion).
2. Quand tous les contrôles de la fiche passent (typecheck, build, Vitest, Playwright, `verifier_preparation.py`, captures relues), elle **fusionne elle-même** si son outil le permet. Sinon, elle demande à Marius un clic sur « Merge pull request ».
3. Une fois la PR fusionnée, elle **enchaîne l’étape suivante** sans attendre de demande. **Exception de session, décision Rayan du 9/11 : arrêt après étape11 et relais à Marius ; étape12 non lancée.**
4. Elle s’arrête et demande uniquement en cas de problème bloquant, de conflit qui change un comportement, de donnée manquante, ou de décision scientifique (D01–D03 : indicateur, historique, sensibilité). Elle ne tranche jamais ces décisions.
5. Journal, `ETAT_DES_ETAPES.json` et ce fichier sont mis à jour à chaque étape ; un conflit de journal se résout en gardant les deux versions (entrées les plus anciennes d’abord), par commit de fusion, sans réécrire l’historique d’autrui.

Architecture décidée : TypeScript strict + Vite + Leaflet 1.9.4 + CSS natif ; Vitest et Playwright pour les contrôles. Pipeline Python existant préservé. Design sobre et peu saturé dans DESIGN.md. Node `>=24.16.0 <25` / npm `>=11.13.0 <12` ; commandes dans `05_application/README.md`.

## Révisions observées pendant la rédaction

| Travail | Révision | Où et limite |
|---|---|---|
| Socle sur main | 54a447c | Documentation et scripts du socle, pas l’ensemble des autres branches |
| Pipeline et carte Axel | 1ecdee0 | branche claude/project-thread-f9xtgf, PR pipeline ; premiers calculs H11 réels, paramètres non validés |
| Contrats MVP | ea8081f | branche mvp/contrats-lots, PR contrats |
| Exports et segmentation L2 | 0c5cfb9 | branche l2/diagnostic-h11-2016 ; 15 520 haies/610 bois, dpc null et scénarios vides dans exports du site |
| Collecte régionale | bec9064 | branche codex/donnees-mvp ; réception distincte du pilote, pas validation d’un modèle régional |

Ces révisions sont des repères de lecture, pas des dépendances déjà fusionnées. Commandes depuis la racine : `git status --short`, `git fetch origin`, `git log -1 --oneline origin/main`, puis inspecter la PR du lot. Reconstituer les données selon GUIDE_SOCLE seulement si absentes.

## Tableau des lots

| Lot | État | Propriétaire | Branche / preuve | Prochaine étape |
|---|---|---|---|---|
| C0 | étapes1–11 intégrées, étape12 livrée | Claude (pour Marius) | PR étape12, voir ci-dessous | étape13 bloquée par D02 complémentaire |
| C1 | exports L2 et catalogue des sources sur main | coordonner avec responsables existants | `data/` + `sources.json` + `paquet.json` ; `composante_id` au format `c('h', 10)` à normaliser | normaliser `composante_id` ; extensions communes/historique/variantes ; D01–D03 |
| C2 | carte/liste/fiche sur main | non réservé | F01/F04 livrées | suite selon ORDRE_DEVELOPPEMENT |
| C3 | F12 (candidats) livrée sur fixtures à l'étape 13 | Claude (pour Marius) | PR étape13 | candidats réels en attente du socle (C1) ; F13/étape 14 |
| C4 | F13 livrée sur fixtures à l'étape 14 | Claude (pour Marius) | PR étape14 | scénarios réels (C1) ; contrat indicateur à trancher |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : [méthode structurelle influence_paires_bois_v1](DECISION_D01.md) choisie par C0 après délégation explicite de Rayan ; comparaison exécutée, aucune distance/probabilité d’espèce adoptée. Distincte de dPC. Intégrée à l’étape12 (extension `priorites` 1.0) ; D03 nécessaire avant toute qualification de robustesse.
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte reçu et consigné dans DECISION_D02.md : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : [proposée par Rayan, acceptée par Marius le 9 novembre](DECISION_D03.md) : tolérances de raccord 0/1/2/5 m (+10 m à part), top 50 avec égalités, Jaccard ≥ 0,80 et Spearman ≥ 0,90. Règle de raccord exacte à préciser par C1 avant calcul ; dispersion et poids des bois hors décision.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- C0, étape 14 terminée, branche `claude/etape-14-scenarios` depuis main `b1b5b25` (#32). Réalisation `97e83b4`, [PR #33](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/33) vers main.
- Fichiers à relire : `05_application/src/features/f13/index.ts`, `src/app/coquille.ts` (zone scénarios), `src/map/adaptateur-leaflet.ts` (`afficherScenario`), `contracts/README.md` (section étape 14), tests `tests/unit/f13/`, `tests/e2e/restauration/scenarios.spec.ts`.
- Preuves : npm ci/build ; 155+1 ignoré puis 156 réels ; Chromium 69+3 ignorés existants ; captures bureau/mobile relues ; Python inchangé ; préparation/diff OK. Linux x64, Node 24.22.1.
- Limites : aucun scénario réel ; contrat indicateur v0.2 / métrique D01 à trancher avec C1 ; macOS/Firefox/WebKit non testés.
- Première action suivante : lancer l'étape 15 selon DECISION_D03 ; demander à C1 la règle de raccord exacte avant le calcul réel des variantes.

Aperçu local : `npm run build` puis `npm run preview` dans `05_application/`. Les commandes de lancement reproductibles restent dans `05_application/README.md` ; cet aperçu ne constitue pas un déploiement.
