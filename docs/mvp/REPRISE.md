# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Codex (Rayan). **Étapes 1 à 4 dans `main` (PR #21), PR #14 et #15 de Rayan fusionnées, étape 5 terminée (pilote réel par défaut, sources). Étapes 6–18 : voir ETAT_DES_ETAPES.json.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication

Conception (#16), étapes 1–4 (#17–#21), contrats et exports L2 de Rayan (#14, #15) et étape 5 (#22) sont **fusionnés dans `main`**. Toujours vérifier Git et les PR ouvertes avant de reprendre.

## Prochaine action

Étape9 terminée sur `codex/etape-09-mailles` depuis main123a3fe (étape8 fusionnée #26). Publier/fusionner puis étape10. Différences cartographiques uniquement, selon [D02](DECISION_D02.md). D01/D03 ouvertes.

## Mode de travail (décision de Marius, 8 novembre 2026)

Remplace, pour l’IA qui développe (C0), l’arrêt après chaque étape prévu par les fiches et la fusion par un tiers :

1. L’IA développeuse **pousse automatiquement** sa branche d’étape et **ouvre elle-même la PR**, sans attendre de validation : une étape = une branche partant de `main` = une PR **vers `main`** (jamais de PR empilée sur une autre branche ; si c’est inévitable, rebasculer la base sur `main` avant fusion).
2. Quand tous les contrôles de la fiche passent (typecheck, build, Vitest, Playwright, `verifier_preparation.py`, captures relues), elle **fusionne elle-même** si son outil le permet. Sinon, elle demande à Marius un clic sur « Merge pull request ».
3. Une fois la PR fusionnée, elle **enchaîne l’étape suivante** sans attendre de demande.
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
| C0 | étape 6 vérifiée, publication en cours | Codex (Rayan), mode « push et PR automatiques » | `main` (`49e1627`) | étape 6 |
| C1 | exports L2 et catalogue des sources sur main | coordonner avec responsables existants | `data/` + `sources.json` + `paquet.json` ; `composante_id` au format `c('h', 10)` à normaliser | normaliser `composante_id` ; extensions communes/historique/variantes ; D01–D03 |
| C2 | carte/liste/fiche sur main | non réservé | F01/F04 livrées | suite selon ORDRE_DEVELOPPEMENT |
| C3 | attend contrat C0 | non réservé | fiches spécifiées | fiche puis listes indisponibles/réelles |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : métrique principale, dénominateur, distances et représentation des bois. Rayan/équipe valident ; C1 prépare comparaison des options. Bloque classement réel F09 et résultats dépendants, pas carte/fiche.
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte reçu et consigné dans DECISION_D02.md : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- Étape9 terminée sur `codex/etape-09-mailles`, base main123a3fe. Réalisation ab4c3a3, [PR #27](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/27).
- Fichiers : pipeline `04_pipeline/mailles/`, complément mailles.geojson et contrat/validation, F08, carte/port, intégration coquille, styles/légende, tests et README.
- 293 mailles1km, origine Lambert93(0,0), partition x/y croissants, unions Nature=haie sur périmètre commun. Revue Axel documentée ; couverture géométrique réelle au lieu d’un seuil de longueur. Écarts de conservation des trois états <0,000001m ; zéro de référence donne relative null. Aucune disparition déduite ni seuil d’appariement adopté.
- Contrôles npm ci/build, 123 tests+1 ignoré puis124 réels, Chromium51+3 ignorés existants ; captures bureau/mobile relues, légende explicative ajoutée sur carte pour mobile. Deux tests Python frontière/traversée/superposition/zéro/signe ; préparation/diff OK. Node24.16/npm11.13/macOS arm64. Firefox/WebKit non contrôlés. Données initiales826Ko gzip, hors historiques optionnels.
- Limites : grille descriptive uniquement, pas d’échelle écologique, couche disponible sur référence L2 puis retirée sur changement de paquet. Les trois longueurs par maille viennent des clichés découpés, pas du catalogue L2 entier. Pas de score/priorité réelle avant D01/D03.
- Prochaine action : fusion puis étape10 (filtres et sélection personnelle versionnée).
