# État courant et reprise autonome

Dernière mise à jour : 8 novembre 2026, Claude (pour Marius). **Étape 1 : Codex, PR #17. Étape 2 : implémentée sur `claude/etape-02-contrats` (empilée sur #17, elle-même sur #16 ; rien n’est fusionné). Étapes 3–18 non lancées.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication de la conception

[PR de conception et coordination](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/16), branche `docs/conception-mvp-19`. Vérifier son statut avant reprise : publication ne signifie pas fusion dans main. Les repères de calcul ci-dessous sont inchangés.

## Prochaine action

Relire puis intégrer dans l’ordre #16 → [#17](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/17) → PR de l’étape 2, et faire valider par C1/Rayan les extensions v0.3 proposées (`05_application/contracts/README.md`). **Attendre la demande explicite avant l’étape 3.** [Ordre des 18 étapes](ORDRE_DEVELOPPEMENT.md) ; état courant dans [ETAT_DES_ETAPES.json](ETAT_DES_ETAPES.json). Les étapes se terminent par compte rendu et arrêt, jamais par lancement automatique de la suivante.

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
| C0 | étape 1 contrôlée (PR #17) ; étape 2 implémentée, **à relire** | Claude (pour Marius) | `claude/etape-02-contrats`, commit `da7c389`, base `bf964ca` (PR #17) | revue des PR #16 → #17 → étape 2 ; validation des extensions v0.3 par C1 |
| C1 | attend C0 ; travail L2–L4 existant | coordonner avec responsables existants | voir révisions ci-dessus ; export L2 accepté tel quel par le validateur | valider/amender les extensions v0.3 ; décisions D01–D03 |
| C2 | contrat C0 disponible sur branche (non fusionné) | non réservé | F01–F08 spécifiées ; fixtures `valid/complet` | lecture fixture, carte/liste via magasin et MapPort |
| C3 | attend contrat C0 | non réservé | fiches spécifiées | fiche puis listes indisponibles/réelles |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : métrique principale, dénominateur, distances et représentation des bois. Rayan/équipe valident ; C1 prépare comparaison des options. Bloque classement réel F09 et résultats dépendants, pas carte/fiche.
- D02 : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. C1 documente ; bloque qualification des candidats et certaines variations historiques.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 : proposition C0 à confirmer par C1. Version Node figée exactement (24.16.0) : `npm ci` refuse toute autre 24.x ; assouplissement à décider. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- Lot C0, étape 2, statut `en_attente` (revue). Réservation `5d21a75` ; **commit de réalisation `da7c3891d1bd7e8974093a6d581c2162ea1271d6`** ; commit de relais documentaire ensuite (`git log -1`). Branche `claude/etape-02-contrats`, [PR #18](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/18) vers `codex/etape-01-base-technique`.
- Fichiers : `05_application/src/core/{contracts,data,state,errors}/`, `src/features/f22/index.ts`, `src/app/controle-paquet.ts`, `src/main.ts` (chargement à la demande), `base.css`, `scripts/generer-fixtures.mjs`, `fixtures/` (16 cas + `attendus.json`), `tests/unit/f22/`, `tests/integration/`, `tests/smoke/paquet.spec.ts`, `contracts/README.md`, `schemas/README.md`, `vite.fixtures.config.ts`, `vitest.config.ts`, `package.json` (scripts seulement, aucune dépendance ajoutée).
- Vérifications exécutées (Linux x64, Node 24.22.1, `npm ci --engine-strict=false`) : typecheck, build, `npm test` 63 réussis (+1 ignoré sans paquet réel), test réel `HAIES_PAQUET_REEL` réussi sur l’export L2 `0c5cfb9` copié hors dépôt (15 520 tronçons, 610 bois, 0 avertissement, 145 ms Node), 10 tests Playwright sur Chromium headless 1243 préinstallé, captures bureau/mobile inspectées, `git diff --check`.
- Résultat : `?paquet=<dossier>` affiche bannière fictive, résumé et disponibilité des entrées des 19 fonctions ; paquet invalide refusé avec message lisible. Accueil ≈ 5,7 Ko ; module de contrôle 29,9 Ko (10,2 Ko gzip) chargé à la demande.
- Limites : extensions v0.3 non validées par C1 ; secteur stocké mais pas encore appliqué aux filtres (appartenance spatiale à fournir par C1/F06) ; persistance de la sélection personnelle à l’étape 10 ; contrats couches/statistiques/mailles/priorités à leurs étapes ; macOS/Firefox/WebKit non vérifiés. `docs/mvp/verifier_preparation.py` échoue déjà sur #17 : statut `controle_a_relire` de l’étape 1 hors de la liste autorisée (non modifié ici).
- Préservation : exports L2, Python, PR #2/#5/#14/#15 non touchés ; aucune fusion.
- Prochaine action : revue de la PR de l’étape 2 ; sur demande explicite seulement, lire `etapes/03.md`.
