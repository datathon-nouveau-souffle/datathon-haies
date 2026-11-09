# État courant et reprise autonome

Dernière mise à jour : 9 novembre2026, Codex (Rayan). Étapes1–16 fusionnées dans main ; étape17 réalisée, PR de livraison à vérifier dans Git. Arrêt avant18 demandé par Rayan.

## Publication

Conception #16, étapes1–5 #17–#22 et exports L2 #14/#15 intégrés. Mode de travail #23 fusionné ; étapes6–11 #24–#29, étape12 #30, complément D02 #31 et étape13 #32 fusionnés. Étape14 : référence et PR dans le relais ci-dessous.

## Prochaine action — arrêt avant la recette finale

Étapes16 et17 réalisées selon le mandat de Rayan. Après vérification de la PR de l’étape17 et de sa fusion, **arrêter avant l’étape18**. Le prochain jalon est la recette finale, à lancer sur demande ; C1 reste attendu pour la règle de raccord, les variantes de sensibilité et les candidats/scénarios réels. Aucun résultat réel absent n’a été complété, aucun raccord scientifique décidé, aucun déploiement.

F19 : exports CSV/JSON et fiche HTML/SVG locale, sélection ou résultats filtrés complets. F24 : copie web versionnée préparée explicitement, corpus vérifié avant activation, ancienne copie conservée si échec ; archive locale avec lanceur Python sans dépendance supplémentaire. Corps du pilote et historiques embarqués, fond IGN distant facultatif.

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
| C0 | étapes1–16 intégrées, étape17 réalisée | Codex (Rayan) | `codex/etape-17-hors-ligne`, voir relais | publication/fusion puis arrêt avant18 |
| C1 | exports L2 et catalogue des sources sur main | coordonner avec responsables existants | `data/` + `sources.json` + `paquet.json` ; `composante_id` au format `c('h', 10)` à normaliser | normaliser `composante_id` ; extensions communes/historique/variantes ; D01–D03 |
| C2 | carte/liste/fiche sur main | non réservé | F01/F04 livrées | suite selon ORDRE_DEVELOPPEMENT |
| C3 | F12 (candidats) livrée sur fixtures à l'étape 13 | Claude (pour Marius) | PR étape13 | candidats réels en attente du socle (C1) ; F13/étape 14 |
| C4 | F13 livrée sur fixtures à l'étape 14 | Claude (pour Marius) | PR étape14 | scénarios réels (C1) ; contrat indicateur à trancher |
| C5 | F18/F21 intégrées, F19 livrée | Codex (Rayan) pour F19 | PR #36, fusion766445b | recette finale sur demande |
| C6 | F22 intégrée, F24 réalisée | Codex (Rayan) pour F24 | étape17, voir relais | arrêt avant18 |

## Décisions ouvertes et chemins de continuation

- D01 : [méthode structurelle influence_paires_bois_v1](DECISION_D01.md) choisie par C0 après délégation explicite de Rayan ; comparaison exécutée, aucune distance/probabilité d’espèce adoptée. Distincte de dPC. Intégrée à l’étape12 (extension `priorites` 1.0) ; D03 nécessaire avant toute qualification de robustesse.
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte reçu et consigné dans DECISION_D02.md : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : [proposée par Rayan, acceptée par Marius le 9 novembre](DECISION_D03.md) : tolérances de raccord 0/1/2/5 m (+10 m à part), top 50 avec égalités, Jaccard ≥ 0,80 et Spearman ≥ 0,90. Règle de raccord exacte à préciser par C1 avant calcul ; dispersion et poids des bois hors décision.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- Étape17 sur `codex/etape-17-hors-ligne`, depuis main `766445b` (#36). Réalisation `83f4e15`, [PR #37](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/37) vers main.
- Fichiers : `05_application/src/offline/` (cache/versions/interface), `scripts/preparer-offline.mjs`, `scripts/paquet-local.py`, `tests/offline/hors-ligne.spec.ts` et unités F24. Détails de lancement et de garanties dans `05_application/README.md` et `src/offline/README.md`.
- Preuves : npm ci/build ; 190+1 ignoré puis191 réels ; Chromium89+3 ignorés existants dont10 hors ligne ; archive4683377 octets, CRC/38 SHA vérifiés, lanceur extrait essayé et recharge sous coupure réseau ; captures bureau/mobile relues ; préparation108 et diff OK. macOS arm64/Node24.16.0.
- Corpus de recette :38 fichiers /35120602 octets, version `a34a09760845`. ZIP généré non commité, lanceur `python3 demarrer.py`, serveur127.0.0.1 seulement. Mesures ponctuelles : liste236ms, préparation231ms, liste après recharge hors ligne224ms ; aucune requête distante. Pas de garantie de ces temps ailleurs.
- Tests sous réseau réellement coupé : pilote réel fiche/source/export ; scénario fictif signalé dans un manifeste de test uniquement ; mises à jour v1→v2, refus v3 corrompue en conservant v2, stockage refusé et effacement confirmé préservant les sélections. Les fixtures n’entrent pas dans l’archive réelle.
- Limites : première ouverture sans fichiers non promise ; garantie limitée au corpus préparé ; fond IGN distant ; C1 réel et question indicateur v0.2 toujours attendus ; Firefox/WebKit/lecteurs d’écran non testés. Données réelles inchangées.
- Première action suivante : vérifier publication/fusion17 puis **arrêt avant18**. Sur demande ultérieure, recette finale avec état explicite des livraisons C1.

Aperçu local : `npm run build` puis `npm run preview` dans `05_application/`. Les commandes de lancement reproductibles restent dans `05_application/README.md` ; cet aperçu ne constitue pas un déploiement.
