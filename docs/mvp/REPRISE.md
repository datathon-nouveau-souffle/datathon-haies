# État courant et reprise autonome

Dernière mise à jour : 8 novembre 2026, Claude (pour Marius). **Étapes 1 et 2 terminées et vérifiées, à fusionner dans `main` dans l’ordre PR #16 → #17 → #18 (fusion par un humain : l’outil de l’IA refuse de fusionner sans relecture). Étapes 3–18 : voir ETAT_DES_ETAPES.json.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication de la conception

[PR de conception et coordination](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/16), branche `docs/conception-mvp-19`. Vérifier son statut avant reprise : publication ne signifie pas fusion dans main. Les repères de calcul ci-dessous sont inchangés.

## Prochaine action

Étape 3 (design et composants de base) sur sa branche d’étape. Mode de travail décidé par Marius le 8 novembre : le développeur principal (C0) enchaîne les étapes, pousse une PR propre (contrôles passés), la fait fusionner (fusion par un humain tant que l’outil de l’IA la refuse) et passe à la suivante sans attendre ; il s’arrête et demande seulement en cas de problème ou de décision scientifique (D01–D03). [Ordre des 18 étapes](ORDRE_DEVELOPPEMENT.md) ; état courant dans [ETAT_DES_ETAPES.json](ETAT_DES_ETAPES.json). Les étapes se terminent par compte rendu et arrêt, jamais par lancement automatique de la suivante.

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
| C0 | étapes 1–3 terminées (fusion #16→#17→#18→étape 3 à faire) | Claude (pour Marius) | `claude/etape-03-design` empilée sur #18 | étape 4 : carte, liste et fiche |
| C1 | contrat v0.2 + extensions v0.3 prêts (PR #18) | coordonner avec responsables existants | export L2 accepté tel quel par le validateur | produire les extensions v0.3 réelles ; décisions D01–D03 |
| C2 | contrat C0 prêt (PR #18) | non réservé | F01–F08 spécifiées ; fixtures `valid/complet` | lecture fixture, carte/liste via magasin et MapPort |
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

- Lot C0, étape 3, statut `termine`. Branche `claude/etape-03-design`, empilée sur `claude/etape-02-contrats` (PR #18). [PR #19](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/19), commit de réalisation `3e8f28d`. Les PR sont à fusionner dans l’ordre #16 → #17 → #18 → #19, par un humain, car l’outil de l’IA refuse de fusionner sans relecture.
- Fichiers : `src/styles/{tokens,base,layout,print}.css`, `src/shared/ui/` (dom, controles, onglets, affichage), `src/shared/format/nombres.ts`, `src/app/{coquille,galerie}.ts` (le panneau provisoire `controle-paquet.ts` de l’étape 2 est supprimé, son contenu va dans l’onglet Données), `src/main.ts`, `welcome.ts` (classe `page`), `tests/smoke/paquet.spec.ts`, `tests/unit/design/contrastes.test.ts`, README.
- Vérifications : typecheck, build, 86 tests Vitest (22 contrastes), 22 tests d’intégration avec le paquet réel, 16 tests Playwright (Chromium headless 1243), captures inspectées, `verifier_preparation.py`, `git diff --check`.
- Résultat : `?paquet=<dossier>` affiche la disposition finale (bannière fictive, en-tête, onglets Haies/Données, recherche et filtres branchés sur l’état, liste ≤ 200 lignes, légende, état « Carte en préparation ») ; `?composants` affiche la galerie.
- Limites : pas encore de carte, de sélection ni de fiche (étape 4) ; liste plafonnée à 200 lignes sans virtualisation ; Firefox, WebKit et lecteurs d’écran non vérifiés.
- Prochaine action : étape 4 (`etapes/04.md`), sur une branche empilée sur l’étape 3 tant que les fusions ne sont pas faites.
