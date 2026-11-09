# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Codex (Rayan). Étapes1–10 fusionnées dans main, étape11 réalisée et vérifiée, livrée par sa PR. Vérifier Git et l’état des PR à la reprise.

## Publication

Conception #16, étapes1–5 #17–#22 et exports L2 #14/#15 intégrés. Mode de travail #23 fusionné ; étapes6–10 #24–#28 fusionnées. Étape11 : référence de réalisation et PR dans le relais ci-dessous.

## Prochaine action — relais à Marius

**Arrêt demandé par Rayan après l’étape11. Ne pas lancer l’étape12 dans cette session.** Marius reprendra depuis main après fusion de la PR d’étape11, puis lira `etapes/12.md`, F09/F10 et [DECISION_D01.md](DECISION_D01.md). D01 structurelle choisie par C0 après délégation de Rayan ; D02 descriptive validée, D03 encore ouverte. Aucun classement réel n’est encore branché au site.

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
| C0 | étapes1–10 intégrées, étape11 livrée ; arrêt demandé | relais à Marius | PR étape11, voir ci-dessous | étape12 à lancer par Marius |
| C1 | exports L2 et catalogue des sources sur main | coordonner avec responsables existants | `data/` + `sources.json` + `paquet.json` ; `composante_id` au format `c('h', 10)` à normaliser | normaliser `composante_id` ; extensions communes/historique/variantes ; D01–D03 |
| C2 | carte/liste/fiche sur main | non réservé | F01/F04 livrées | suite selon ORDRE_DEVELOPPEMENT |
| C3 | attend contrat C0 | non réservé | fiches spécifiées | fiche puis listes indisponibles/réelles |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : [méthode structurelle influence_paires_bois_v1](DECISION_D01.md) choisie par C0 après délégation explicite de Rayan ; comparaison exécutée, aucune distance/probabilité d’espèce adoptée. Distincte de dPC. Étape12 pour l’intégration ; D03 nécessaire avant toute qualification de robustesse.
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte reçu et consigné dans DECISION_D02.md : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- C0, étape11 terminée, branche `codex/etape-11-methode-priorite` depuis main `e85f375` (fusion #28). Réalisation `6707afa`, [PR #29](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/29) vers main. Vérifier son état fusionné à la reprise. **Étape12 non lancée : arrêt demandé par Rayan, relais à Marius.**
- Fichiers à relire : `docs/mvp/DECISION_D01.md`, `04_pipeline/priorite/{README.md,modele.py,preparer.py,comparer_pc.py}`, tests, `reference/{priorites.json,controle.json}`, `comparaison_pc.json`. Le produit n’est pas copié dans data/ ; dpc et metadata.indicateur v0.2 restent null. UI : accueil recentré sur recherche/chiffres, historique replié, messages de disponibilité corrigés pour ne plus annoncer D01 ouverte.
- Méthode : paires non ordonnées de bois reliées, retrait interne de tous les enfants d’un parent ; référence globale fixe2719 paires. Bois super-nœuds, contacts exacts y compris bois–bois, aucun coût métrique ni espèce.15 520 parents évalués,397 effets positifs/15123 nuls ; maximum280 paires (10,298%). Zéro ne signifie pas absence d’intérêt écologique.
- Preuves :5 tests de méthode/PC (incluant80 retraits de groupes synthétiques),32 comparaisons structurelles réelles optimisées/complètes identiques ; reproduction du produit à l’octet près ;24 comparaisons PC réelles aux paramètres diagnostiques non adoptés. Partition des bois identique au L2 après contrôle par ensembles d’IDs. L2 :22 tests rejoués.
- Recette applicative : npm ci/build,126 tests+1 ignoré puis127 avec HAIES_PAQUET_REEL ; browsers:install/test:smoke57 réussis+3 ignorés existants ; captures bureau/mobile relues ; préparation/diff OK. macOS arm64, Node24.16/npm11.13, environnement Python existant sans mise à jour. Autres navigateurs non contrôlés. Données initiales826Ko gzip, hors historiques optionnels.
- Limites : influence structurelle d’un réseau cartographié, pas PC ni qualité d’habitat/effet biologique. Sensible au découpage des bois et aux contacts exacts ; D03 reste à traiter. Les distances PC100/500/1000m sont des diagnostics, pas des paramètres retenus. D02 n’autorise toujours pas de candidat automatique sans seuils/critères complémentaires.
- Première action de Marius : vérifier la fusion de la PR d’étape11, créer une branche d’étape12 depuis main, définir le contrat exécutable/additif des priorités1.0, valider le produit contre les IDs de la référence, puis F09/F10 et explications simples. Ne pas injecter la nouvelle métrique dans `dpc` en la renommant implicitement. Conserver nulls et les paramètres/référence. Aucun moteur de calcul dans le navigateur.

Aperçu local de cette livraison : http://127.0.0.1:4175/ pendant la session. Les commandes de lancement reproductibles restent dans `05_application/README.md` ; cet aperçu ne constitue pas un déploiement.
