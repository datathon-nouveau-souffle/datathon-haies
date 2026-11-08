# État courant et reprise autonome

Dernière mise à jour : 8 novembre 2026, Claude (pour Marius). **Étapes 1 à 4 dans `main` (PR #21), PR #14 et #15 de Rayan fusionnées, étape 5 terminée (pilote réel par défaut, sources). Étapes 6–18 : voir ETAT_DES_ETAPES.json.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication

Conception (#16), étapes 1–4 (#17–#21), contrats et exports L2 de Rayan (#14, #15) et étape 5 (#22) sont **fusionnés dans `main`**. Toujours vérifier Git et les PR ouvertes avant de reprendre.

## Prochaine action

**Étape 6 en cours** sur `codex/etape-06-recherche-secteurs`, depuis `main` après fusion de #23 (`ff6a5e5`). Ordre des 18 étapes : [ORDRE_DEVELOPPEMENT.md](ORDRE_DEVELOPPEMENT.md) ; état courant : [ETAT_DES_ETAPES.json](ETAT_DES_ETAPES.json). Petite amélioration en attente (non faite) : le champ de recherche ne cherche que dans les identifiants techniques ; renommer son libellé et son aide en conséquence.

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
| C0 | étapes 1–5 dans `main` ; relais au Codex de Rayan | Codex (Rayan), mode « push et PR automatiques » | `main` (`49e1627`) | étape 6 |
| C1 | exports L2 et catalogue des sources sur main | coordonner avec responsables existants | `data/` + `sources.json` + `paquet.json` ; `composante_id` au format `c('h', 10)` à normaliser | normaliser `composante_id` ; extensions communes/historique/variantes ; D01–D03 |
| C2 | carte/liste/fiche sur main | non réservé | F01/F04 livrées | suite selon ORDRE_DEVELOPPEMENT |
| C3 | attend contrat C0 | non réservé | fiches spécifiées | fiche puis listes indisponibles/réelles |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : métrique principale, dénominateur, distances et représentation des bois. Rayan/équipe valident ; C1 prépare comparaison des options. Bloque classement réel F09 et résultats dépendants, pas carte/fiche.
- D02 : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. C1 documente ; bloque qualification des candidats et certaines variations historiques.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- Lot C0 (pour C1/C5), étape 5, statut `termine`. Branche `claude/etape-05-socle-sources` créée depuis `main` (`af8b05b`, après fusion de #14 et #15), [PR #22](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/22) vers `main`, commit `a336739`.
- Fichiers : `05_application/data/{sources,paquet}.json`, `data/README.md`, `scripts/preparer-donnees.mjs`, `package.json` (scripts `donnees` et `build`), `.gitignore` (`public/data/*`), `public/data/README.md`, `src/features/f21/`, `src/features/f04/`, `src/app/coquille.ts`, `src/main.ts` (pilote réel par défaut), extension `couches` des sources (`v0_3.ts`, `valider.ts`), fixtures régénérées, tests (`unit/f21`, `integration/donnees-reelles`, `e2e/exploration/pilote-reel`, `smoke/startup` → `?accueil`).
- Vérifications : build avec copie générée, 104 tests Vitest, 24 tests d’intégration avec données réelles, 37 tests Playwright, captures inspectées, `verifier_preparation.py`, `git diff --check`.
- Limites : tests Python L2 non rejoués ici (geopandas absent) ; `composante_id` non normalisé (C1) ; aucune priorité (D01).
- Prochaine action : étape 6 (`etapes/06.md`), reprise par le Codex de Rayan selon « Mode de travail » ci-dessus.
