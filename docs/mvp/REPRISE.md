# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Codex (Rayan). Étapes1–14 et D03 (#34) fusionnées ; étape15 réalisée sur fixtures, publication en cours. Vérifier Git et l’état des PR à la reprise.

## Publication

Conception #16, étapes1–5 #17–#22 et exports L2 #14/#15 intégrés. Mode de travail #23 fusionné ; étapes6–11 #24–#29, étape12 #30, complément D02 #31 et étape13 #32 fusionnés. Étape14 : référence et PR dans le relais ci-dessous.

## Prochaine action — relais de l’étape 15

**F17 livré sur fixtures : contrat `sensibilite` 1.0, rapports statistiques hors navigateur et panneau de lecture.** D03 est appliquée sans changement de seuil : top 50 avec égalités, Jaccard ≥0,80 et Spearman ≥0,90 à 1/2/5 m, 10 m séparé. Le pilote affiche « Stabilité non évaluée ». C1 doit préciser la règle de raccord exacte (contacts, méthode, attribution aux parents) et produire les vraies variantes avant toute qualification réelle. Les fixtures ne valident ni raccord ni terrain.

À la reprise : vérifier la PR de l’étape15 et sa fusion, puis attendre la demande de Rayan pour l’étape16 (exports). Candidats/scénarios réels toujours attendus de C1 sur le socle EPSG:2154 ; contrat des valeurs de scénarios v0.2 / `metadata.indicateur=null` toujours à régler avec C1. Aucun changement d’ordre ni déploiement.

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
| C0 | étapes1–14 intégrées, étape15 réalisée sur fixtures | Codex (Rayan) | `codex/etape-15-sensibilite`, voir relais | publication/fusion puis arrêt avant étape16 |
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

- Étape15 sur `codex/etape-15-sensibilite`, depuis main `442854a` (#34). Contrat et écran F17 sur fixtures, aucun raccord réel décidé. Réalisation `9bd13e0`, [PR #35](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/35) vers main.
- Fichiers : `05_application/src/features/f17/index.ts`, `src/core/contracts/sensibilite.ts`, `src/core/data/valider-sensibilite.ts`, `04_pipeline/sensibilite/rapporter.py` et son README ; contrat étape15 dans `05_application/contracts/README.md`.
- Preuves : npm ci/build ; 181+1 ignoré, puis182 avec paquet réel ; Chromium75+3 ignorés existants, captures bureau/mobile relues ; 6 tests Python du rapport ; préparation/diff OK. macOS arm64, Node24.16.0/npm11.13.0/Python3.9.6, Chromium1254.
- Compatibilité : cœur v0.2 et anciennes variantes v0.3 lisibles ; seule la nouvelle extension contrôlée permet F17. Null et série constante restent non évalués. Fixtures générées avant les tests, aucun paquet répétitif ajouté à Git ; données réelles inchangées.
- Limites : règle de raccord et variantes réelles attendues de C1 ; aucun candidat/scénario réel ; contrat indicateur v0.2 à trancher ; Firefox/WebKit/lecteurs d’écran non testés. Copies locales non suivies apparues dans les fixtures conservées hors de la livraison.
- Première action suivante : terminer publication/fusion de l’étape15 après recette, puis arrêt avant étape16 ; C1 peut préparer la règle de raccord et ses résultats.

Aperçu local : `npm run build` puis `npm run preview` dans `05_application/`. Les commandes de lancement reproductibles restent dans `05_application/README.md` ; cet aperçu ne constitue pas un déploiement.
