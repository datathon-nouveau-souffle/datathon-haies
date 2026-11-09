# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Codex (Rayan). **Étapes 1 à 4 dans `main` (PR #21), PR #14 et #15 de Rayan fusionnées, étape 5 terminée (pilote réel par défaut, sources). Étapes 6–18 : voir ETAT_DES_ETAPES.json.** Vérifier Git et les PR à chaque reprise avant de traiter ce tableau comme actuel.

## Publication

Conception (#16), étapes 1–4 (#17–#21), contrats et exports L2 de Rayan (#14, #15) et étape 5 (#22) sont **fusionnés dans `main`**. Toujours vérifier Git et les PR ouvertes avant de reprendre.

## Prochaine action

Étapes 6 (#24, b80ed5c) et 7 (#25, d34ee0b) fusionnées dans main. Étape 8 réservée sur `codex/etape-08-historique` depuis d34ee0b, en attente du texte D02. Rayan indique D02 validée le 9/11 ; retrouver le texte précis (appariement, tolérances, CR/ZB, cas 2000) avant toute application. Les documents précédents l'indiquent encore ouverte.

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
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte précis demandé, non retrouvé dans main : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- C0, étape 7 terminée sur `codex/etape-07-contexte-reseau`, base `b80ed5c` (main après #24). Réalisation `36e064a`, [PR #25](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/25) vers main.
- Fichiers : `src/features/f03/`, `f05/`, coquille, adaptateur Leaflet et port (communes), styles ; tests unitaires F05/F22 et parcours contexte/réseau.
- Contexte initial : boisements 2016, limites communales 2026, sources/licences existantes. Aucune donnée ajoutée ; autres couches non embarquées (choix de sobriété), aucun enrichissement/jointure nouveau. L’interface réutilise les composantes L2 opaques et leurs paramètres sans recalcul ni normalisation. Surface cumulée des bois distincts, chevauchements éventuels inclus et expliqués.
- Contrôles macOS arm64/Node24.16.0/npm11.13.0 : npm ci/build, 117 tests + 1 ignoré, 118 avec HAIES_PAQUET_REEL ; browsers:install et test:smoke 45 réussis + 3 ignorés existants. Captures réelles bureau/mobile relues. Python L2 22 réussites, préparation/diff OK. Débordement du hash corrigé après relecture des captures ; ordre clavier actualisé pour le contrôle de contexte. Commandes détaillées dans README.
- Limites : Firefox/WebKit non vérifiés ; pas de nouveau calcul de graphe, ni de surface d’union réseau ; aucun seuil écologique adopté. Données générées toujours 795 Ko gzip. D01/D03 ouvertes. D02 annoncée validée par Rayan : référence exacte demandée, pas encore retrouvée dans main.
- Prochaine action : fusionner étape 7, puis étape 8 en appliquant exclusivement les règles D02 consignées. Les six couches historiques sont présentes dans le socle local ; ne pas faire d’appariement par seul ID.

### Relais étape 8 — attente de référence D02

Branche `codex/etape-08-historique` depuis main `d34ee0b` (fusion #25). Aucun code historique développé. Fiche 08/F07 relues, six couches historiques présentes dans le socle local ; CHAMPS_UTILISATION confirme que le cas 2000 requiert la règle de l’équipe. Prochaine action : lire le lien/fichier/message D02 demandé à Rayan, puis exécuter l’étape 8. Aperçu local de l’étape 7 disponible sur http://127.0.0.1:4174/ pendant la session.
