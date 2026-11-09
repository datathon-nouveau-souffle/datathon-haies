# État courant et reprise autonome

Dernière mise à jour : 9 novembre 2026, Claude (pour Marius). Étapes1–12 fusionnées dans main, complément D02 fusionné (#31), étape13 réalisée (interface F12 sur fixtures). Vérifier Git et l’état des PR à la reprise.

## Publication

Conception #16, étapes1–5 #17–#22 et exports L2 #14/#15 intégrés. Mode de travail #23 fusionné ; étapes6–11 #24–#29, étape12 #30 et complément D02 #31 fusionnés. Étape13 : référence et PR dans le relais ci-dessous.

## Prochaine action — étape 14 ou reconfirmation sur le socle

**Étape 13 livrée : interface F12 (liaisons candidates) + contrat `candidats` 1.0, sur fixtures conformes.** Le complément D02 est validé et fusionné (#31 : couverture par objet, T=10 m, <50 %). **Aucun candidat réel sur le pilote** : les tracés métriques historiques 1947/2010 (EPSG:2154) et le recalcul des gains ne sont pas disponibles dans l'environnement de développement — production en attente du producteur C1 sur le socle, puis reconfirmation des valeurs D02. L'étape 14 (F13, scénarios de restauration précalculés) peut avancer sur fixtures de la même façon ; D03 reste ouverte et bloque F17 (étape 15).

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
| C3 | F12 (candidats) livrée sur fixtures à l'étape 13 | Claude (pour Marius) | PR étape13 | candidats réels en attente du socle (C1) ; F13/étape 14 |
| C4 | attend contrat C0 | non réservé | F13 spécifiée | scénario fictif complet |
| C5 | attend contrat C0 | non réservé | F18/F19/F21 spécifiées | sélection versionnée et restitution |
| C6 | attend premier chemin C0 | non réservé | F22/F24 spécifiées | protocole intégration et offline |

## Décisions ouvertes et chemins de continuation

- D01 : [méthode structurelle influence_paires_bois_v1](DECISION_D01.md) choisie par C0 après délégation explicite de Rayan ; comparaison exécutée, aucune distance/probabilité d’espèce adoptée. Distincte de dPC. Intégrée à l’étape12 (extension `priorites` 1.0) ; D03 nécessaire avant toute qualification de robustesse.
- D02 : Rayan indique la validation par l’équipe le 9/11. Texte reçu et consigné dans DECISION_D02.md : rapprochement historique, tolérances, CR/ZB et cas annee_disp=2000. Ne pas substituer un choix C0.
- D03 : paramètres et variantes de sensibilité justifiés. Bloque qualification de robustesse réelle F17.
- T01 : pile et versions vérifiées à l’étape 1 ; API, état partagé et validation du contrat livrés à l’étape 2. Extensions v0.3 adoptées par C0 (C1 peut demander une évolution versionnée). Plage Node `>=24.16.0 <25`. Les choix techniques réversibles sont résolus et expliqués par l’IA ; les décisions scientifiques D01–D03 restent distinctes.

## Passage de relais courant

- C0, étape 13 terminée, branche `claude/etape-13-candidats` depuis main `af6368b` (inclut #31). Reprise d'un commit WIP antérieur `03e8799` (contrat `candidats` 1.0, préservé), complété par l'UI, les fixtures et les tests. Réalisation `8a183df`, [PR #32](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/32) vers main. Vérifier l'état fusionné à la reprise.
- Fichiers à relire : `05_application/src/core/contracts/v0_3.ts` (contrat candidats), `src/core/data/valider.ts` + `charger.ts` (validation + empreinte), `src/features/f12/index.ts`, `src/app/coquille.ts`, `src/map/adaptateur-leaflet.ts` (afficherCandidats/montrerCandidat), `contracts/README.md` (section étape 13), fixtures `valid/candidats` + 4 cas refusés, tests `tests/unit/f12/`, `tests/e2e/exploration/candidats.spec.ts`.
- Produit : contrat additif `candidats` 1.0 validé au chargement (couverture < seuil pour un candidat, raison obligatoire indéterminé/exclu, traçabilité source, gain nullable) ; panneau F12 par statut/année, détail par liaison, surlignage carte (tirets), réserves D02. Aucun calcul navigateur.
- Preuves : npm ci/build ; 152+1 ignoré puis 153 réels ; Chromium 65+3 ignorés existants ; captures bureau/mobile relues ; Python inchangé (priorité 5, L2 22) ; préparation/diff OK. Linux x64, Node 24.22.1. 869 Ko gzip.
- Limites : **candidats réels absents** (socle 1947/2010 EPSG:2154 indisponible ici) ; gains non calculés ; valeurs D02 à reconfirmer sur le socle ; macOS/Firefox/WebKit non testés ; F13 (étape 14) et F17 (étape 15, D03) hors périmètre.
- Première action suivante : soit lancer l'étape 14 (F13, scénarios de restauration sur fixtures), soit, dès le socle disponible chez C1, produire `candidats.json` réel et reconfirmer T/seuil.

Aperçu local : `npm run build` puis `npm run preview` dans `05_application/`. Les commandes de lancement reproductibles restent dans `05_application/README.md` ; cet aperçu ne constitue pas un déploiement.
