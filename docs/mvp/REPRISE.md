# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Claude (pour Marius). Étapes1–11 fusionnées dans main, étape12 réalisée et vérifiée, livrée par sa PR. Vérifier Git et l’état des PR à la reprise.

## Publication

Conception #16, étapes1–5 #17–#22 et exports L2 #14/#15 intégrés. Mode de travail #23 fusionné ; étapes6–11 #24–#29 fusionnées. Étape12 : référence de réalisation et PR dans le relais ci-dessous.

## Prochaine action — arrêt sur décision D02

**Étape12 livrée (priorités D01 et explications dans l’application). Étape13 non lancée : elle exige de « résoudre D02 pour la sélection de candidats ».** DECISION_D02 n’autorise aucune tolérance d’appariement ni sélection automatique de candidats sans validation complémentaire. Décision attendue de l’équipe : distance et critères de recouvrement géométriques, traitement des cas ambigus, règle de regroupement des tracés contigus. Sans elle, C0 ne crée aucun candidat. D03 reste ouverte (bloque toute qualification de robustesse, étape15).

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
| C3 | attend contrat C0 | non réservé | fiches spécifiées | fiche puis listes indisponibles/réelles |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : [méthode structurelle influence_paires_bois_v1](DECISION_D01.md) choisie par C0 après délégation explicite de Rayan ; comparaison exécutée, aucune distance/probabilité d’espèce adoptée. Distincte de dPC. Intégrée à l’étape12 (extension `priorites` 1.0) ; D03 nécessaire avant toute qualification de robustesse.
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte reçu et consigné dans DECISION_D02.md : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- C0, étape12 terminée, branche `claude/etape-12-priorites` depuis main `20d3deb` (fusion #29). Réalisation `4a67a2c`, [PR #30](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/30) vers main. Vérifier son état fusionné à la reprise.
- Fichiers à relire : `05_application/src/core/data/{valider.ts,charger.ts,priorites.ts}`, `src/features/{f09,f10}/index.ts`, `src/app/coquille.ts`, `contracts/README.md` (section étape12), `data/priorites.json` (copie octet du produit D01), tests `tests/unit/{f09,f10}/`, `tests/e2e/exploration/priorites.spec.ts`.
- Produit : contrat additif `priorites` 1.0 validé au chargement ; panneau « Haies qui relient des bois » (par secteur), colonne « Paires de bois séparées », tri d’influence et filtre d’effet, mise en évidence carte, explication de fiche avec champs sources. `dpc`/`metadata.indicateur` toujours null. Un `dpc` fictif ne rend plus F09/F10 disponibles.
- Preuves : npm ci/build ; 144+1 ignoré puis 145 réels ; Chromium 61+3 ignorés existants ; captures bureau/mobile relues ; Python priorité 5 et L2 22, produit reproduit à l’octet ; préparation/diff OK. Linux x64, Node 24.22.1/npm 11.13.0, Chromium 1243 aliasé (browsers:install bloqué par le proxy). Données initiales 869 Ko gzip.
- Limites : macOS, Firefox/WebKit et lecteurs d’écran non contrôlés ; export F19 à l’étape16 (`texteExplication` prêt) ; zéro non qualifié (doublée ou hors chemin) ; robustesse non évaluée (D03).
- Première action suivante : obtenir de l’équipe la validation D02 complémentaire, la consigner dans DECISION_D02.md, puis lancer l’étape13 depuis main.

Aperçu local : `npm run build` puis `npm run preview` dans `05_application/`. Les commandes de lancement reproductibles restent dans `05_application/README.md` ; cet aperçu ne constitue pas un déploiement.
