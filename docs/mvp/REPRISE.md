# État courant et reprise autonome

Dernière préparation : 8 novembre 2026, Codex. **Étape 1 implémentée et contrôlée par Codex sur `codex/etape-01-base-technique`, base `5d8f1db` de la PR #16 encore ouverte. Étapes 2–18 non lancées.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication de la conception

[PR de conception et coordination](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/16), branche `docs/conception-mvp-19`. Vérifier son statut avant reprise : publication ne signifie pas fusion dans main. Les repères de calcul ci-dessous sont inchangés.

## Prochaine action

Relire la [PR de l’étape 1 #17](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/17), puis **attendre la demande explicite de Rayan avant l’étape 2**. [Ordre des 18 étapes](ORDRE_DEVELOPPEMENT.md) ; état courant dans [ETAT_DES_ETAPES.json](ETAT_DES_ETAPES.json). Les étapes se terminent par compte rendu et arrêt, jamais par lancement automatique de la suivante.

Architecture décidée : TypeScript strict + Vite + Leaflet stable 1.9.4 + CSS natif ; Vitest et Playwright pour les contrôles. Pipeline Python existant préservé. Design sobre et peu saturé dans DESIGN.md. 19 modules de fonction réservés ; outillage et écran minimal démarrables, sans fonction métier. Node 24.16.0/npm 11.13.0 figés ; commandes dans `05_application/README.md`.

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
| C0 | étape 1 contrôlée (PR #17) ; **étape 2 en cours** | Claude (pour Marius) | `claude/etape-02-contrats`, base `bf964ca` (PR #17) | contrats, validation, fixtures, état partagé |
| C1 | attend C0 ; travail L2–L4 existant | coordonner avec responsables existants | voir révisions ci-dessus | adaptateur et décisions D01–D03 |
| C2 | attend contrat C0 | non réservé | F01–F08 spécifiées | lecture fixture, carte/liste |
| C3 | attend contrat C0 | non réservé | fiches spécifiées | fiche puis listes indisponibles/réelles |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : métrique principale, dénominateur, distances et représentation des bois. Rayan/équipe valident ; C1 prépare comparaison des options. Bloque classement réel F09 et résultats dépendants, pas carte/fiche.
- D02 : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. C1 documente ; bloque qualification des candidats et certaines variations historiques.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API et extensions de contrat restent à stabiliser à l’étape 2. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- Lot C0, étape 1 contrôlée, revue indépendante non réalisée. Réservation `dfbcc65` ; **commit de réalisation vérifié `b1b0a04f847f6c71d8d64f706f1ebf3d90ccc9e9`**. [PR #17](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/17) ouverte, non fusionnée. Le commit de relais suivant ne modifie que la documentation ; le retrouver avec `git log -1 --oneline` sur la branche.
- Fichiers : configurations et lockfile de `05_application/`, `index.html`, `src/main.ts`, `src/app/welcome.ts`, `src/styles/base.css`, tests unitaires/démarrage et README ; journal, cette reprise et ligne 1 de l’état des étapes.
- Vérifications : `npm ci`, `npm run typecheck`, `npm run build`, `npm test` (2), `npm run browsers:install`, `npm run test:smoke` (2), développement ouvert dans Chromium, captures ordinateur/mobile inspectées, `git diff --check`. Détails et versions dans le README.
- État local : fichiers du lot committés et poussés ; sorties `dist/`, `node_modules/` et `test-results/` ignorées et régénérables.
- Résultat : écran sobre et explicite sur l’absence de carte et de données. HTML/CSS/JS : 3 317 octets bruts. Ni contrat détaillé, ni science, ni fonction métier.
- Limites : macOS arm64/Chromium seulement ; pas Firefox/WebKit/Linux, pas recette F24. Aucun blocage technique. L’avertissement NO_COLOR/FORCE_COLOR vient de l’environnement de test et n’affecte pas les résultats.
- Préservation : worktree séparé ; journal préexistant modifié dans le worktree L2 laissé intact. PR #2/#5/#14/#15 et leurs branches non intégrées. PR #16 encore ouverte : PR d’étape empilée sur sa branche, à réaligner sur main après intégration de la conception, en conservant toutes les entrées du journal.
- Prochaine action : relire la PR #17. Ensuite attendre Rayan ; sur demande seulement, lire `etapes/02.md` et réexaminer Git/PR avant de toucher les contrats.
