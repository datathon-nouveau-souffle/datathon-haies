# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Codex (Rayan). **Étapes 1 à 4 dans `main` (PR #21), PR #14 et #15 de Rayan fusionnées, étape 5 terminée (pilote réel par défaut, sources). Étapes 6–18 : voir ETAT_DES_ETAPES.json.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication

Conception (#16), étapes 1–4 (#17–#21), contrats et exports L2 de Rayan (#14, #15) et étape 5 (#22) sont **fusionnés dans `main`**. Toujours vérifier Git et les PR ouvertes avant de reprendre.

## Prochaine action

Étape10 terminée sur codex/etape-10-filtres-selection depuis main f0e3186. Publier/fusionner puis étape11. Rayan délègue explicitement le choix D01 le9/11 (« fait le toi-même ») : comparer les méthodes et retenir un modèle documenté après vérification, sans faire passer une métrique structurelle pour un effet biologique. D03 reste à résoudre.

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

- D01 : choix délégué par Rayan à C0 le9/11 ; comparaison contrôlée puis modèle à consigner à l’étape11, sans conclusion biologique non démontrée. Non encore résolu.
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte reçu et consigné dans DECISION_D02.md : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- Étape10 terminée, branche codex/etape-10-filtres-selection depuis main f0e3186. Réalisation abcf7a2, [PR #28](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/28).
- Fichiers : F15/F18, état/sélecteurs/réducteur, core/storage/selection.ts et README, coquille liste/fiche, tests de persistance/filtres et parcours.
- Bornes de longueur inclusives, tri stable et mêmes IDs carte/liste/export. Sélection locale v1 par jeu/source/millésime/fictif et empreinte de paramètres ; objets/scénarios séparés. Anciennes versions non réattribuées, références absentes signalées, sauvegarde refusée expliquée. Confirmation de vidage, favoris conservés après filtre.
- Contrôles npm ci/build,126 unités+1 ignoré puis127 réels ; Chromium57+3 ignorés existants, captures bureau/mobile relues ; refus stockage/restauration/suppression/versions/types/bornes/ex æquo vérifiés. Préparation/diff OK. macOS/Node24.16/npm11.13 ; autres moteurs non testés. Données initiales826Ko gzip.
- Limites : sauvegarde locale à cet ordinateur/origine, aucun partage ; version inconnue invalidée avec message (pas migration aveugle). Scénarios réels encore absents, parcours scénario sur fixture uniquement.
- Prochaine action : fusion puis étape11. Rayan autorise C0 à choisir D01 après comparaison ; ne pas présenter la délégation comme validation d’un modèle encore non exécuté. D02 descriptive validée, D03 distincte.
